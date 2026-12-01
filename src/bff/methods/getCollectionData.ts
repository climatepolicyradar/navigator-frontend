import { fetchDocumentGraph, TGraphDocument } from "@/api/documentGraph";

export const getCollectionData = async (slug: string): Promise<TGraphDocument | null> => {
  const collection = await fetchDocumentGraph({
    apiUrl: process.env.CONCEPTS_API_URL,
    slug,
    include: ["children", "children.children"],
    taxonomy: ["**/case_category::*", "**/jurisdiction::*", "**/principal_law::*"],
  });

  return collection?.type === "collection" ? collection : null;
};
