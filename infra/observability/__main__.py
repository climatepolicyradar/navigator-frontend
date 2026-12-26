"""Grafana observability for the frontend estate."""

from dataclasses import dataclass

import pulumi
import pulumiverse_grafana as grafana
from synthetics import (
    ALERT_SENSITIVITIES,
    FrontendSynthetics,
    SyntheticsConfig,
    resolve_probe_ids,
)


@dataclass(frozen=True)
class Theme:
    """What this project needs to know about one frontend theme."""

    # if this is specified, we will setup "journey" synthetics, which tracks the sitemap
    # for paths like /geography/{geo} etc.
    sitemap_path: str | None = None


# Each stack is responsible for monitoring every theme.
# We do not create a stack per theme to avoid inhertting that complexity in
# this stack similar to ../platform
THEMES: dict[str, Theme] = {
    "ccc": Theme(sitemap_path="/sitemap.xml"),
    "cpr": Theme(sitemap_path="/sitemap.xml"),
    "cclw": Theme(sitemap_path="/sitemap.xml"),
    "mcf": Theme(sitemap_path="/sitemap.xml"),
}

config = pulumi.Config()
env = pulumi.get_stack()


grafana_provider = grafana.Provider(
    "grafana",
    sm_access_token=config.require_secret("grafana_sm_access_token"),
    sm_url=config.require("grafana_sm_url"),
)

# Guarded here so a typo fails the preview instead of the apply.
alert_sensitivity = config.require("alert_sensitivity")
if alert_sensitivity not in ALERT_SENSITIVITIES:
    raise ValueError(
        f"Invalid alert_sensitivity '{alert_sensitivity}'. "
        f"Expected one of: {', '.join(ALERT_SENSITIVITIES)}"
    )

frequency_ms = config.require_int("frequency_ms")
probe_names = config.require_object("grafana_probe_names")
api_url = config.require("api_url")

for theme, theme_config in THEMES.items():
    frontend = pulumi.StackReference(f"climatepolicyradar/frontend/{theme}-{env}")

    FrontendSynthetics(
        f"{theme}-{env}-synthetics",
        config=SyntheticsConfig(
            theme=theme,
            env=env,
            # require_output rather than get_output: a missing export should
            # fail here, not silently produce a check pointed at "None".
            app_url=frontend.require_output("app_url"),
            origin_url=frontend.require_output("ecs_service_url"),
            api_url=api_url,
            sitemap_path=theme_config.sitemap_path,
            probe_names=probe_names,
            frequency_ms=frequency_ms,
            alert_sensitivity=alert_sensitivity,
        ),
        opts=pulumi.ResourceOptions(provider=grafana_provider),
    )

# Every theme shares one search API, so it is checked once. This runs a query against each
# of its dependencies and answers 503 if any fail, which tells an API fault apart from a
# theme's: both red is the API, a theme's search check red on its own is the theme's filters.
grafana.syntheticmonitoring.Check(
    f"search-api-{env}-health",
    job=f"search-api-{env}-health",
    target=f"{api_url}/search/health",
    probes=grafana.syntheticmonitoring.get_probes_output(
        opts=pulumi.InvokeOptions(provider=grafana_provider)
    ).probes.apply(lambda probes: resolve_probe_ids(probes, probe_names)),
    enabled=True,
    frequency=frequency_ms,
    timeout=10_000,
    alert_sensitivity=alert_sensitivity,
    labels={"environment": env, "tier": "api"},
    settings=grafana.syntheticmonitoring.CheckSettingsArgs(
        http=grafana.syntheticmonitoring.CheckSettingsHttpArgs(
            method="GET",
            valid_status_codes=[200],
            fail_if_not_ssl=True,
            cache_busting_query_param_name="__sm_cb",
        ),
    ),
    opts=pulumi.ResourceOptions(provider=grafana_provider),
)
