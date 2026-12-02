import { fetchDocumentGraph } from "@/api/documentGraph";
import { isLitigationCollection, TLitigationCollection } from "@/types";

export const getCollectionData = async (slug: string): Promise<TLitigationCollection | null> => {
  const collection = await fetchDocumentGraph({
    taxonomy: ["category::Litigation/case_category::*/**", "category::Litigation/jurisdiction::*/**", "category::Litigation/principal_law::*/**"],
    include: ["children.children"],
    apiUrl: process.env.CONCEPTS_API_URL,
    slug,
  });

  return collection && isLitigationCollection(collection) ? collection : null;
};
