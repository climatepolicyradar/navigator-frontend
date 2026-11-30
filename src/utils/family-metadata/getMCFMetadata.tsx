import { TGraphDocument } from "@/api/documentGraph";
import { ExternalLink } from "@/components/ExternalLink";
import { Geographies } from "@/components/molecules/geographies/Geographies";
import { EN_DASH } from "@/constants/chars";
import { getApprovedYearFromEvents } from "@/helpers/getApprovedYearFromEvents";
import { getSumUSD } from "@/helpers/getSumUSD";
import { IFamilyDocumentTopics, IMetadata } from "@/types";
import { documentTypeLabel, familyMetadata, geographies } from "@/utils/documentGraph";
import { getTopicsMetadataItem } from "@/utils/family-metadata/getTopicsMetadataItem";
import { familyTopicsHasTopics } from "@/utils/topics/familyTopicsHasTopics";

export function getMCFMetadata(family: TGraphDocument, familyTopics: IFamilyDocumentTopics | null): IMetadata[] {
  const metadata = [];

  const approvalYear = getApprovedYearFromEvents(family);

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
    value: documentTypeLabel(family) || EN_DASH,
  });

  if (familyMetadata(family)?.project_value_fund_spend && familyMetadata(family)?.project_value_fund_spend[0] !== "0") {
    metadata.push({
      label: "Fund Spend",
      value: getSumUSD(familyMetadata(family)?.project_value_fund_spend),
    });
  }

  if (familyMetadata(family)?.project_value_co_financing && familyMetadata(family)?.project_value_co_financing[0] !== "0") {
    metadata.push({
      label: "Co-Financing",
      value: getSumUSD(familyMetadata(family)?.project_value_co_financing),
    });
  }

  /* Metadata */
  if (familyMetadata(family)?.status?.length) {
    metadata.push({
      label: "Status",
      value: familyMetadata(family).status.join(", "),
    });
  }
  if (familyMetadata(family)?.theme?.length) {
    metadata.push({
      label: "Theme",
      value: familyMetadata(family).theme.join(", "),
    });
  }
  if (familyMetadata(family)?.implementing_agency?.length) {
    metadata.push({
      label: "Implementing Agency",
      value: familyMetadata(family).implementing_agency.join(", "),
    });
  }
  if (familyMetadata(family)?.sector?.length) {
    metadata.push({
      label: "Sector",
      value: familyMetadata(family).sector.join(", "),
    });
  }
  if (familyMetadata(family)?.focal_area?.length) {
    metadata.push({
      label: "Focal Area",
      value: familyMetadata(family).focal_area.join(", "),
    });
  }
  if (familyMetadata(family)?.result_area?.length) {
    metadata.push({
      label: "Result Area",
      value: familyMetadata(family).result_area.join(", "),
    });
  }

  metadata.push({
    label: "Type",
    value: "Project", // MCF families are always projects
  });

  if (familyMetadata(family)?.project_url && familyMetadata(family)?.project_url[0] !== "") {
    metadata.push({
      label: "Source",
      value: (
        <ExternalLink url={familyMetadata(family).project_url[0]} className="underline">
          Visit project page
        </ExternalLink>
      ),
    });
  }

  /* Topics */
  if (familyTopicsHasTopics(familyTopics)) {
    const topics = getTopicsMetadataItem(familyTopics);
    if (topics) metadata.push(topics);
  }

  return metadata;
}
