import { TGraphDocument } from "@/api/documentGraph";
import { ConceptHierarchy } from "@/components/molecules/conceptHierarchy/ConceptHierarchy";
import { EN_DASH } from "@/constants/chars";
import { FILING_DATE_EVENT_TYPES } from "@/constants/events";
import { IMetadata } from "@/types";
import { TLegalConcepts } from "@/utils/buildConceptHierarchy";
import { eventType, familyMetadata } from "@/utils/documentGraph";

export const getCollectionMetadata = (collection: TGraphDocument, legalConcepts: TLegalConcepts): IMetadata[] => {
  const collectionMetadata: IMetadata[] = [];
  const families = collection.children ?? [];

  const filingDates = families
    .flatMap((family) => [family, ...(family.children ?? [])])
    .filter((doc) => doc.events[0]?.timestamp && FILING_DATE_EVENT_TYPES.includes(eventType(doc, doc.events[0])))
    .map((doc) => new Date(doc.events[0].timestamp));

  if (filingDates.length > 0) {
    const earliestFilingDate = new Date(Math.min(...filingDates.map((date) => date.getTime())));
    collectionMetadata.push({
      label: "Filing date",
      value: earliestFilingDate && !isNaN(earliestFilingDate.getUTCFullYear()) ? earliestFilingDate.getUTCFullYear() : EN_DASH,
    });
  } else {
    collectionMetadata.push({
      label: "Filing date",
      value: EN_DASH,
    });
  }

  collectionMetadata.push({
    label: "Status",
    value: (families[0] ? familyMetadata(families[0]).status?.join(", ") : null) || EN_DASH,
  });

  collectionMetadata.push({
    label: "At issue",
    value: collection.description,
  });

  // Each family within the collection shares the same case categories and principal laws
  const hierarchy = (families[0] && legalConcepts[families[0].id]) || [];

  const caseCategories = hierarchy.filter((concept) => concept.type === "case_category");
  collectionMetadata.push({
    label: "Case category",
    value: (
      <div className="grid">
        {caseCategories.length > 0 ? caseCategories.map((category) => <ConceptHierarchy key={category.id} concept={category} />) : EN_DASH}
      </div>
    ),
  });
  const principalLaws = hierarchy.filter((concept) => concept.type === "principal_law");
  collectionMetadata.push({
    label: "Principal law",
    value: (
      <div className="grid">{principalLaws.length > 0 ? principalLaws.map((law) => <ConceptHierarchy key={law.id} concept={law} />) : EN_DASH}</div>
    ),
  });

  return collectionMetadata;
};
