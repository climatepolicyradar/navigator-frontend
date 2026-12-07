from dataclasses import dataclass

import pulumi
import pulumi_aws as aws
from pulumi_aws.ecs.express_gateway_service import (
    ExpressGatewayService,
    ExpressGatewayServiceNetworkConfigurationArgs,
    ExpressGatewayServicePrimaryContainerArgs,
    ExpressGatewayServicePrimaryContainerEnvironmentArgs,
    ExpressGatewayServicePrimaryContainerSecretArgs,
    ExpressGatewayServiceScalingTargetArgs,
)

from .util import ci_boundary_arn


@dataclass
class ExpressGatewayConfig:
    port: int = 8080
    health_check_path: str = "/"
    cpu: str = "2048"
    memory: str = "4096"
    min_task_count: int = 1
    max_task_count: int = 4
    scaling_target_value: int = 500


def prefix_name() -> str:
    stack = pulumi.get_stack()  # e.g. "mcf-staging" or "mcf-production"
    app, env = stack.rsplit("-", 1)
    return f"{app}-frontend-{env}"


class ExpressGatewayServiceComponent(pulumi.ComponentResource):
    def __init__(
        self,
        name: str,
        config: ExpressGatewayConfig,
        image_identifier: str,
        cluster_arn: pulumi.Output[str],
        task_execution_role_arn: pulumi.Output[str],
        infrastructure_role_arn: pulumi.Output[str],
        security_group_ids: list[pulumi.Output[str]],
        subnets: list[pulumi.Output[str]],
        env_vars: dict[str, str] | None = None,
        runtime_environment_secrets: dict[str, pulumi.Output] | None = None,
        image_deployed_outside_pulumi: bool = False,
        opts: pulumi.ResourceOptions | None = None,
    ):
        super().__init__("pkg:index:ExpressGatewayService", name, None, opts)
        self._prefix = name if pulumi.get_stack().startswith("pr-") else prefix_name()
        self._opts = self._get_opts(opts)

        ecs_task_role = aws.iam.Role(
            f"{self._prefix}-ecs-task-role",
            name=f"{self._prefix}-ecs-task-role",
            assume_role_policy=aws.iam.get_policy_document(
                statements=[
                    aws.iam.GetPolicyDocumentStatementArgs(
                        effect="Allow",
                        principals=[
                            aws.iam.GetPolicyDocumentStatementPrincipalArgs(
                                type="Service",
                                identifiers=["ecs-tasks.amazonaws.com"],
                            )
                        ],
                        actions=["sts:AssumeRole"],
                    ),
                ]
            ).json,
            permissions_boundary=ci_boundary_arn(),
        )

        primary = ExpressGatewayServicePrimaryContainerArgs(
            image=image_identifier,
            container_port=config.port,
            environments=[
                ExpressGatewayServicePrimaryContainerEnvironmentArgs(name=k, value=v)
                for k, v in (env_vars or {}).items()
            ],
            secrets=[
                ExpressGatewayServicePrimaryContainerSecretArgs(name=k, value_from=v)
                for k, v in (runtime_environment_secrets or {}).items()
            ],
        )

        self.service = ExpressGatewayService(
            f"{self._prefix}-ecs-express-service",
            service_name=self._prefix,
            cluster=cluster_arn,
            execution_role_arn=task_execution_role_arn,
            infrastructure_role_arn=infrastructure_role_arn,
            task_role_arn=ecs_task_role.arn,  # service-specific
            primary_container=primary,
            health_check_path=config.health_check_path,
            cpu=config.cpu,
            memory=config.memory,
            scaling_targets=[
                ExpressGatewayServiceScalingTargetArgs(
                    auto_scaling_metric="REQUEST_COUNT_PER_TARGET",  # Average over 60s interval
                    auto_scaling_target_value=config.scaling_target_value,  # Requests per target per minute
                    min_task_count=config.min_task_count,
                    max_task_count=config.max_task_count,
                ),
            ],
            network_configurations=[
                ExpressGatewayServiceNetworkConfigurationArgs(
                    security_groups=security_group_ids, subnets=subnets
                ),
            ],
            # deploy_ecs_express.sh rolls the image out, so Pulumi only sets
            # it when creating the service. Every update then keeps the
            # image from state, which the project's `refresh: always` reads
            # from the running service, so an update never rolls it back.
            opts=pulumi.ResourceOptions(
                ignore_changes=["primaryContainer.image"]
                if image_deployed_outside_pulumi
                else None
            ),
        )

        self.url = self.service.ingress_paths.apply(
            lambda p: p[0].endpoint if p else None
        )
        self.domain_name = self.url.apply(
            lambda u: u.removeprefix("https://") if u else None
        )
        self.register_outputs({"url": self.url, "domain_name": self.domain_name})

    def _get_opts(
        self, opts: pulumi.ResourceOptions | None = None
    ) -> pulumi.ResourceOptions:
        return pulumi.ResourceOptions.merge(
            pulumi.ResourceOptions(parent=self, protect=True),
            opts or pulumi.ResourceOptions(),
        )
