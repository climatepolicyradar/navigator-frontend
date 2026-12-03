import { getDocumentTypeLabel } from "@/bff/methods/getDocumentTypeLabel";
import { ExternalLink } from "@/components/ExternalLink";
import { Geographies } from "@/components/molecules/geographies/Geographies";
import { EN_DASH } from "@/constants/chars";
import { getApprovedYearFromEvents } from "@/helpers/getApprovedYearFromEvents";
import { getSumUSD } from "@/helpers/getSumUSD";
import { IMetadata, isProject, TPrincipal } from "@/types";
import { getTopicsMetadataItem } from "@/utils/family-metadata/getTopicsMetadataItem";
import { geographies, labelValues } from "@/utils/labels";

export function getMCFMetadata(family: TPrincipal): IMetadata[] {
  const metadata = [];

  const approvalYear = getApprovedYearFromEvents(family.events);
  const project = isProject(family) ? family.attributes : null;

  if (approvalYear) {
    metadata.push({
      label: "Approval FY",
      value: approvalYear,
    });
  }

  /* Geography */
  if (geographies(family).length > 0) {
    metadata.push({
      label: "Geography",
      value: <Geographies geographyLabels={geographies(family)} />,
    });
  }

  metadata.push({
    label: "Fund",
    value: getDocumentTypeLabel(family.labels) || EN_DASH,
  });

  if (project?.fund_spend_usd) {
    metadata.push({
      label: "Fund Spend",
      value: getSumUSD([String(project.fund_spend_usd)]),
    });
  }

  if (project?.co_financing_usd) {
    metadata.push({
      label: "Co-Financing",
      value: getSumUSD([String(project.co_financing_usd)]),
    });
  }

  /* Metadata */
  if (labelValues(family, "project_status").length) {
    metadata.push({
      label: "Status",
      value: labelValues(family, "project_status").join(", "),
    });
  }
  if (labelValues(family, "theme").length) {
    metadata.push({
      label: "Theme",
      value: labelValues(family, "theme").join(", "),
    });
  }
  if (labelValues(family, "implementing_agency").length) {
    metadata.push({
      label: "Implementing Agency",
      value: labelValues(family, "implementing_agency").join(", "),
    });
  }
  if (labelValues(family, "sector").length) {
    metadata.push({
      label: "Sector",
      value: labelValues(family, "sector").join(", "),
    });
  }
  if (labelValues(family, "focal_area").length) {
    metadata.push({
      label: "Focal Area",
      value: labelValues(family, "focal_area").join(", "),
    });
  }
  if (labelValues(family, "result_area").length) {
    metadata.push({
      label: "Result Area",
      value: labelValues(family, "result_area").join(", "),
    });
  }

  metadata.push({
    label: "Type",
    value: "Project", // MCF families are always projects
  });

  if (project?.url) {
    metadata.push({
      label: "Source",
      value: (
        <ExternalLink url={project.url} className="underline">
          Visit project page
        </ExternalLink>
      ),
    });
  }

  /* Topics */
  const topics = getTopicsMetadataItem(family);
  if (topics) metadata.push(topics);

  return metadata;
}
