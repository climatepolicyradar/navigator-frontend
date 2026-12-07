import { ConceptHierarchy } from "@/components/molecules/conceptHierarchy/ConceptHierarchy";
import { EN_DASH } from "@/constants/chars";
import { IMetadata, TLitigationCollection } from "@/types";
import { getFirstDocumentDate, subtreesOfType } from "@/utils/litigationCase";
import { getYear } from "@/utils/timedate";

export const getCollectionMetadata = (collection: TLitigationCollection): IMetadata[] => {
  const cases = collection.children;
  const filingDate = cases.map(getFirstDocumentDate).filter(Boolean).sort()[0];

  // Each case within the collection shares the same case categories and principal laws
  const taxonomy = cases[0]?.taxonomy ?? [];
  const caseCategories = subtreesOfType(taxonomy, "case_category");
  const principalLaws = subtreesOfType(taxonomy, "principal_law");

  return [
    { label: "Filing date", value: getYear(filingDate) ?? EN_DASH },
    { label: "Status", value: cases[0]?.attributes.status || EN_DASH },
    { label: "At issue", value: collection.description },
    {
      label: "Case category",
      value: (
        <div className="grid">
          {caseCategories.length > 0 ? caseCategories.map((category) => <ConceptHierarchy key={category.id} concept={category} />) : EN_DASH}
        </div>
      ),
    },
    {
      label: "Principal law",
      value: (
        <div className="grid">{principalLaws.length > 0 ? principalLaws.map((law) => <ConceptHierarchy key={law.id} concept={law} />) : EN_DASH}</div>
      ),
    },
  ];
};
