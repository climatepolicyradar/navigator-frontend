import { TGraphDocument } from "@/api/documentGraph";
import { loadTaxonomy } from "@/api/taxonomy";
import { TNestedSearchLabel } from "@/types";
import { buildConceptHierarchy, TLegalConcepts } from "@/utils/buildConceptHierarchy";
import { category, labels } from "@/utils/documentGraph";

const LEGAL_CONCEPT_PATTERNS = ["**/case_category::*", "**/jurisdiction::*", "**/principal_law::*"];

const pruneToIds = (nodes: TNestedSearchLabel[], ids: Set<string>): TNestedSearchLabel[] =>
  nodes.flatMap((node) => {
    const children = pruneToIds(node.children, ids);
    return ids.has(node.id) || children.length > 0 ? [{ ...node, children }] : [];
  });

export const loadLegalConcepts = async (families: TGraphDocument[]): Promise<TLegalConcepts> => {
  const litigationFamilies = families.filter((family) => category(family) === "Litigation");
  if (litigationFamilies.length === 0) return {};

  const taxonomy = await loadTaxonomy(process.env.CONCEPTS_API_URL, {
    patterns: LEGAL_CONCEPT_PATTERNS,
    filters: { op: "or", filters: litigationFamilies.map((family) => ({ field: "id", op: "contains", value: family.id })) },
  });

  return Object.fromEntries(
    litigationFamilies.map((family) => {
      const conceptIds = new Set(labels(family, "legal_concept").map((label) => label.id));
      return [family.id, buildConceptHierarchy(pruneToIds(taxonomy, conceptIds))];
    })
  );
};
