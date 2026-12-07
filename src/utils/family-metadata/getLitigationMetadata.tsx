import { ConceptHierarchy } from "@/components/molecules/conceptHierarchy/ConceptHierarchy";
import { Geographies } from "@/components/molecules/geographies/Geographies";
import { EN_DASH, ID_SEPARATOR } from "@/constants/chars";
import { FILING_DATE_EVENT_TYPES } from "@/constants/events";
import { IMetadata, isLitigationCase, TNestedSearchLabel, TPrincipal } from "@/types";
import { getTopicsMetadataItem } from "@/utils/family-metadata/getTopicsMetadataItem";
import { documentType, geographies } from "@/utils/labels";
import { subtreesOfType } from "@/utils/litigationCase";

const filingTimestamp = (family: TPrincipal): string | null => {
  return (
    [family, ...family.children]
      .filter((doc) => doc.events[0]?.timestamp && FILING_DATE_EVENT_TYPES.includes(documentType(doc) ?? doc.events[0].value))
      .map((doc) => doc.events[0].timestamp)
      .sort()[0] ?? null
  );
};

const hierarchyValue = (concepts: TNestedSearchLabel[]) => (
  <div className="grid">{concepts.length > 0 ? concepts.map((concept) => <ConceptHierarchy key={concept.id} concept={concept} />) : EN_DASH}</div>
);

export function getLitigationMetadata(family: TPrincipal): IMetadata[] {
  const metadata = [];
  const taxonomy = family.taxonomy ?? [];
  const litigationCase = isLitigationCase(family) ? family.attributes : null;
  const isUSA = geographies(family).some((geo) => geo.id.split(ID_SEPARATOR)[1].toLowerCase() === "usa");
  const filedAt = isUSA && family.published_date ? family.published_date : filingTimestamp(family);

  metadata.push({
    label: "Filing year",
    value: filedAt ? new Date(filedAt).getUTCFullYear() : EN_DASH,
  });

  metadata.push({
    label: "Status",
    value: litigationCase?.status || EN_DASH,
  });

  if (geographies(family).length > 0) {
    metadata.push({
      label: "Geography",
      value: <Geographies geographyLabels={geographies(family)} />,
    });
  }

  if (isUSA) {
    metadata.push({
      label: "Docket number",
      value: <div className="grid">{litigationCase?.case_number ? <span>{litigationCase.case_number}</span> : EN_DASH}</div>,
    });
  }

  metadata.push({ label: "Court/admin entity", value: hierarchyValue(subtreesOfType(taxonomy, "jurisdiction")) });
  metadata.push({ label: "Case category", value: hierarchyValue(subtreesOfType(taxonomy, "case_category")) });
  metadata.push({ label: "Principal law", value: hierarchyValue(subtreesOfType(taxonomy, "principal_law")) });

  if (isUSA && family.parents[0]?.description) {
    metadata.push({
      label: "At issue",
      value: (
        <div className="grid">
          <span>{family.parents[0].description}</span>
        </div>
      ),
    });
  }

  const topics = getTopicsMetadataItem(family);
  if (topics) metadata.push(topics);

  return metadata;
}
