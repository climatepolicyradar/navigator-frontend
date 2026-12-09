"""The CloudFront distribution behind an environment's cdn hostname.

It serves the environment's document cache bucket: the cached copies of the
source documents the apps link to.
"""

import pulumi
import pulumi_aws as aws


def protect_resources(
    args: pulumi.ResourceTransformationArgs,
) -> pulumi.ResourceTransformationResult:
    # Every resource is protected, so replacing or deleting one needs a person
    # to `pulumi state unprotect` it first. The CI role has no Delete* grants.
    if args.opts.protect is not False:
        args.opts.protect = True

    return pulumi.ResourceTransformationResult(props=args.props, opts=args.opts)


pulumi.runtime.register_stack_transformation(protect_resources)

config = pulumi.Config()
bucket_name = config.require("bucket_name")
certificate_domain = config.require("certificate_domain")
aliases = config.require_object("aliases")
# Other distributions that keep read access to the bucket: the cpr account's
# distribution this one replaces, kept as the rollback path until the move has
# settled. A secret, because the ARNs contain another account's id.
retained_reader_arns = config.get_secret_object("retained_reader_arns") or []
# Frontend distributions that serve some paths straight from the bucket, such as
# the CCLW site's old Rails file links. A secret, because the ARNs contain an
# account id.
frontend_reader_arns = config.get_secret_object("frontend_reader_arns") or []
# Each stack copies the cpr account's distribution it replaces, and those were
# set up by hand differently, so these differ per stack.
http_version = config.get("http_version") or "http2"
# Sandbox and staging serve plain HTTP too; production only serves HTTPS.
viewer_protocol_policy = config.get("viewer_protocol_policy") or "allow-all"
waf_enabled = config.get_bool("waf_enabled")
waf_enabled = True if waf_enabled is None else waf_enabled
# Denies any request to the bucket that isn't over HTTPS. CloudFront always
# reaches S3 over HTTPS, so this never affects the distribution.
deny_insecure_transport = config.get_bool("deny_insecure_transport") or False

# Explicit providers do not inherit the stack's aws:defaultTags, so pass them in
# for the us-east-1 resources to be tagged too.
default_tags = pulumi.Config("aws").require_object("defaultTags")

# Certificates used by CloudFront must be in us-east-1.
us_east_1 = aws.Provider(
    "us-east-1",
    region="us-east-1",
    default_tags=aws.ProviderDefaultTagsArgs(tags=default_tags["tags"]),
)

bucket = aws.s3.get_bucket(bucket=bucket_name)

# The certificate is validated by DNS. The validation record goes in the
# climatepolicyradar.org zone, which is still in the cpr account, so it is added
# by hand from the `certificate_validation_record` output.
certificate = aws.acm.Certificate(
    "cdn",
    domain_name=certificate_domain,
    validation_method="DNS",
    opts=pulumi.ResourceOptions(provider=us_east_1),
)

certificate_validation = aws.acm.CertificateValidation(
    "cdn",
    certificate_arn=certificate.arn,
    opts=pulumi.ResourceOptions(
        provider=us_east_1,
        # Fails fast if the record hasn't been added, rather than after the
        # default 75 minutes.
        custom_timeouts=pulumi.CustomTimeouts(create="20m"),
    ),
)

origin_access_control = aws.cloudfront.OriginAccessControl(
    "cdn",
    name=f"{bucket_name}-oac",
    description=f"Lets CloudFront read {bucket_name}",
    origin_access_control_origin_type="s3",
    signing_behavior="always",
    signing_protocol="sigv4",
)

# AWS-managed policies, whose ids are the same in every account.
# @see: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/using-managed-cache-policies.html
CACHING_OPTIMIZED_POLICY_ID = "658327ea-f89d-4fab-a63d-7e88639e58f6"
# @see: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/using-managed-origin-request-policies.html
CORS_S3_ORIGIN_POLICY_ID = "88a5eaf4-2fd4-4709-b370-b4c650ea3fcf"
# @see: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/using-managed-response-headers-policies.html
CORS_WITH_PREFLIGHT_POLICY_ID = "5cc3b908-e619-4b99-88e5-2cf7f45965bd"

ORIGIN_ID = "document-cache-bucket"


def _managed_rule_group(priority: int, name: str) -> aws.wafv2.WebAclRuleArgs:
    """An AWS managed rule group, counted and enforced as AWS defines it."""
    return aws.wafv2.WebAclRuleArgs(
        name=f"AWS-{name}",
        priority=priority,
        statement=aws.wafv2.WebAclRuleStatementArgs(
            managed_rule_group_statement=aws.wafv2.WebAclRuleStatementManagedRuleGroupStatementArgs(
                vendor_name="AWS",
                name=name,
            ),
        ),
        override_action=aws.wafv2.WebAclRuleOverrideActionArgs(none={}),
        visibility_config=aws.wafv2.WebAclRuleVisibilityConfigArgs(
            sampled_requests_enabled=True,
            cloudwatch_metrics_enabled=True,
            metric_name=f"AWS-{name}",
        ),
    )


# The same rules as the web ACL the CloudFront console created for a cpr
# account distribution this replaces. Not every one had a web ACL.
web_acl = None
if waf_enabled:
    web_acl_name = f"cdn-{pulumi.get_stack()}-waf"
    web_acl = aws.wafv2.WebAcl(
        "cdn",
        name=web_acl_name,
        scope="CLOUDFRONT",
        default_action=aws.wafv2.WebAclDefaultActionArgs(allow={}),
        rules=[
            _managed_rule_group(0, "AWSManagedRulesAmazonIpReputationList"),
            _managed_rule_group(1, "AWSManagedRulesCommonRuleSet"),
            _managed_rule_group(2, "AWSManagedRulesKnownBadInputsRuleSet"),
        ],
        visibility_config=aws.wafv2.WebAclVisibilityConfigArgs(
            sampled_requests_enabled=True,
            cloudwatch_metrics_enabled=True,
            metric_name=web_acl_name,
        ),
        opts=pulumi.ResourceOptions(provider=us_east_1),
    )

distribution = aws.cloudfront.Distribution(
    "cdn",
    comment=f"CDN ({pulumi.get_stack()})",
    enabled=True,
    is_ipv6_enabled=True,
    http_version=http_version,
    price_class="PriceClass_All",
    web_acl_id=web_acl.arn if web_acl else None,
    aliases=aliases,
    origins=[
        aws.cloudfront.DistributionOriginArgs(
            domain_name=bucket.bucket_regional_domain_name,
            origin_id=ORIGIN_ID,
            origin_access_control_id=origin_access_control.id,
        )
    ],
    default_cache_behavior=aws.cloudfront.DistributionDefaultCacheBehaviorArgs(
        target_origin_id=ORIGIN_ID,
        viewer_protocol_policy=viewer_protocol_policy,
        allowed_methods=["GET", "HEAD"],
        cached_methods=["GET", "HEAD"],
        compress=True,
        cache_policy_id=CACHING_OPTIMIZED_POLICY_ID,
        origin_request_policy_id=CORS_S3_ORIGIN_POLICY_ID,
        response_headers_policy_id=CORS_WITH_PREFLIGHT_POLICY_ID,
    ),
    restrictions=aws.cloudfront.DistributionRestrictionsArgs(
        geo_restriction=aws.cloudfront.DistributionRestrictionsGeoRestrictionArgs(
            restriction_type="none",
        ),
    ),
    viewer_certificate=aws.cloudfront.DistributionViewerCertificateArgs(
        # Taken from the validation, not the certificate, so the distribution
        # can't be created until the certificate is issued.
        acm_certificate_arn=certificate_validation.certificate_arn,
        ssl_support_method="sni-only",
        minimum_protocol_version="TLSv1.2_2021",
    ),
)

bucket_policy_statements: list = [
    {
        "Sid": "AllowCloudFrontServicePrincipal",
        "Effect": "Allow",
        "Principal": {"Service": "cloudfront.amazonaws.com"},
        "Action": "s3:GetObject",
        "Resource": f"{bucket.arn}/*",
        "Condition": {
            "StringEquals": {
                "AWS:SourceArn": pulumi.Output.all(
                    distribution.arn, retained_reader_arns, frontend_reader_arns
                ).apply(lambda args: [args[0], *args[1], *args[2]])
            }
        },
    }
]
# Staging's hand-written policy had this; sandbox's didn't. Sandbox was copied
# from the cpr account as it was, so it is off there for now.
# TODO: review whether to turn it on for sandbox too.
if deny_insecure_transport:
    bucket_policy_statements.append(
        {
            "Sid": "DenyInsecureTransport",
            "Effect": "Deny",
            "Principal": "*",
            "Action": "s3:*",
            "Resource": f"{bucket.arn}/*",
            "Condition": {"Bool": {"aws:SecureTransport": "false"}},
        }
    )

# This is the bucket's whole policy, replacing the one written by hand in each
# account, which granted the cpr account's distribution.
bucket_policy = aws.s3.BucketPolicy(
    "cdn",
    bucket=bucket.id,
    policy=pulumi.Output.json_dumps(
        {
            "Version": "2012-10-17",
            "Id": "PolicyForCloudFrontPrivateContent",
            "Statement": bucket_policy_statements,
        }
    ),
)

certificate_validation_option = certificate.domain_validation_options.apply(
    lambda options: options[0]
)
pulumi.export(
    "certificate_validation_record",
    certificate_validation_option.apply(
        lambda option: {
            "name": option.resource_record_name,
            "type": option.resource_record_type,
            "value": option.resource_record_value,
        }
    ),
)
pulumi.export("distribution_id", distribution.id)
pulumi.export("distribution_domain_name", distribution.domain_name)
