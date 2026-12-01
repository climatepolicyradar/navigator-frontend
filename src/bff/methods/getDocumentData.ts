import { fetchDocumentGraph } from "@/api/documentGraph";
import { isPrincipalDocument, TGraphDocument, TPrincipalDocument } from "@/types";

const withoutTaxonomy = <T extends TGraphDocument>(document: T): T => ({
  ...document,
  taxonomy: null,
  children: document.children?.map(withoutTaxonomy) ?? null,
});

export const getDocumentData = async (slug: string): Promise<TPrincipalDocument | null> => {
  const document = await fetchDocumentGraph({
    include: ["parents", "parents.children"],
    apiUrl: process.env.CONCEPTS_API_URL,
    taxonomy: ["concept::*/**"],
    slug,
  });

  if (!document || !isPrincipalDocument(document)) return null;
  return { ...document, parents: [withoutTaxonomy(document.parents[0])] };
};
