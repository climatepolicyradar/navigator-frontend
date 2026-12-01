import { fetchDocumentGraph, TGraphDocument } from "@/api/documentGraph";
import { withoutParentTaxonomies } from "@/utils/documentGraph";

export const getDocumentData = async (slug: string): Promise<TGraphDocument | null> => {
  const document = await fetchDocumentGraph({
    apiUrl: process.env.CONCEPTS_API_URL,
    include: ["parents", "parents.children"],
    taxonomy: ["concept::*/**"],
    slug,
  });

  return document?.type === "document" ? withoutParentTaxonomies(document) : null;
};
