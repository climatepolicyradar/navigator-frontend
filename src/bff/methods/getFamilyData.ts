import { fetchDocumentGraph, TGraphDocument } from "@/api/documentGraph";
import { withoutParentTaxonomies } from "@/utils/documentGraph";

export const getFamilyData = async (slug: string): Promise<TGraphDocument | null> => {
  const family = await fetchDocumentGraph({
    apiUrl: process.env.CONCEPTS_API_URL,
    slug,
    include: ["parents", "parents.children", "children"],
    taxonomy: ["**/case_category::*", "**/jurisdiction::*", "**/principal_law::*", "concept::*/**"],
  });

  return family?.type === "principal" ? withoutParentTaxonomies(family) : null;
};
