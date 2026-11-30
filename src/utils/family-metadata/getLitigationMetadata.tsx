import { ReactNode } from "react";

import { TGraphDocument } from "@/api/documentGraph";
import { ConceptHierarchy } from "@/components/molecules/conceptHierarchy/ConceptHierarchy";
import { Geographies } from "@/components/molecules/geographies/Geographies";
import { EN_DASH, ID_SEPARATOR } from "@/constants/chars";
import { FILING_DATE_EVENT_TYPES } from "@/constants/events";
import { IFamilyDocumentTopics, IMetadata } from "@/types";
import { TLegalConcepts } from "@/utils/buildConceptHierarchy";
import { eventType, familyMetadata, geographies } from "@/utils/documentGraph";
import { getTopicsMetadataItem } from "@/utils/family-metadata/getTopicsMetadataItem";
import { familyTopicsHasTopics } from "@/utils/topics/familyTopicsHasTopics";

export function getLitigationMetadata(
  family: TGraphDocument,
  familyTopics: IFamilyDocumentTopics | null,
  legalConcepts: TLegalConcepts
): IMetadata[] {
  const metadata = [];

  const hierarchy = legalConcepts[family.id] ?? [];

  const isUSA = geographies(family).some((geo) => geo.id.split(ID_SEPARATOR)[1].toLowerCase() === "usa");

  /* Filing year */
  let filingTimestamp = [family, ...(family.children ?? [])]
    .filter((doc) => doc.events[0] && FILING_DATE_EVENT_TYPES.includes(eventType(doc, doc.events[0])))
    .map((doc) => doc.events[0].timestamp)[0];
  if (isUSA && family.published_date) filingTimestamp = family.published_date;

  metadata.push({
    label: "Filing year",
    value: filingTimestamp ? new Date(filingTimestamp).getUTCFullYear() : EN_DASH,
  });

  /* Status */
  metadata.push({
    label: "Status",
    value: familyMetadata(family).status ?? EN_DASH,
  });

  /* Geography */
  if (geographies(family).length > 0) {
    metadata.push({
      label: "Geography",
      value: <Geographies geographyLabels={geographies(family)} />,
    });
  }

  /* Docket number */
  if (isUSA) {
    metadata.push({
      label: "Docket number",
      value: (
        <div className="grid">
          {familyMetadata(family).case_number?.length > 0
            ? familyMetadata(family).case_number?.map((label) => <span key={label}>{label}</span>)
            : EN_DASH}
        </div>
      ),
    });
  }

  /* Court/admin entity */
  const legalEntities = hierarchy.filter((concept) => concept.type === "jurisdiction");
  metadata.push({
    label: "Court/admin entity",
    value: (
      <div className="grid">
        {legalEntities.length > 0 ? legalEntities.map((entity) => <ConceptHierarchy key={entity.id} concept={entity} />) : EN_DASH}
      </div>
    ),
  });

  /* Case category */
  const caseCategories = hierarchy.filter((concept) => concept.type === "case_category");
  metadata.push({
    label: "Case category",
    value: (
      <div className="grid">
        {caseCategories.length > 0 ? caseCategories.map((category) => <ConceptHierarchy key={category.id} concept={category} />) : EN_DASH}
      </div>
    ),
  });

  /* Principal law */
  const principalLaws = hierarchy.filter((concept) => concept.type === "principal_law");
  metadata.push({
    label: "Principal law",
    value: (
      <div className="grid">{principalLaws.length > 0 ? principalLaws.map((law) => <ConceptHierarchy key={law.id} concept={law} />) : EN_DASH}</div>
    ),
  });

  /* At issue */
  let atIssueValue: ReactNode = null;

  if (isUSA && (family.parents ?? [])[0]) {
    atIssueValue = <span>{(family.parents ?? [])[0].description}</span>;
  } else if (!isUSA && familyMetadata(family).core_object?.length > 0) {
    atIssueValue = familyMetadata(family).core_object.map((label) => <span key={label}>{label}</span>);
  }

  if (atIssueValue) {
    metadata.push({
      label: "At issue",
      value: <div className="grid">{atIssueValue}</div>,
    });
  }

  /* Topics */
  if (familyTopicsHasTopics(familyTopics)) {
    const topics = getTopicsMetadataItem(familyTopics);
    if (topics) metadata.push(topics);
  }

  return metadata;
}
