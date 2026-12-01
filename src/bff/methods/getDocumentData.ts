import { fetchDocumentGraph } from "@/api/documentGraph";
import { isChildDocument, TGraphDocument, TChildDocument } from "@/types";

const withoutTaxonomy = <T extends TGraphDocument>(document: T): T => ({
  ...document,
  taxonomy: null,
  children: document.children?.map(withoutTaxonomy) ?? null,
});

export const getDocumentData = async (slug: string): Promise<TChildDocument | null> => {
  const document = await fetchDocumentGraph({
    include: ["parents", "parents.children"],
    apiUrl: process.env.CONCEPTS_API_URL,
    taxonomy: ["concept::*/**"],
    slug,
  });

  if (!document || !isChildDocument(document)) return null;
  return { ...document, parents: [withoutTaxonomy(document.parents[0])] };
};
