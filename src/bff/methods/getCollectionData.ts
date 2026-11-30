import { fetchDocumentGraph, TGraphDocument } from "@/api/documentGraph";
import { loadLegalConcepts } from "@/bff/methods/loadLegalConcepts";
import { TCollectionPresentationalResponse } from "@/types";
import { TLegalConcepts } from "@/utils/buildConceptHierarchy";

export const getCollectionData = async (slug: string): Promise<TCollectionPresentationalResponse> => {
  const errors: Error[] = [];

  let collection: TGraphDocument | null;
  try {
    collection = await fetchDocumentGraph({
      apiUrl: process.env.CONCEPTS_API_URL,
      slug,
      include: ["children", "children.children"],
    });
  } catch (error) {
    errors.push(new Error("Failed to fetch collection data", { cause: error }));
    return { data: null, errors };
  }

  if (collection?.type !== "collection") return { data: null, errors };

  let legalConcepts: TLegalConcepts = {};
  try {
    legalConcepts = await loadLegalConcepts(collection.children ?? []);
  } catch (error) {
    errors.push(new Error("Failed to fetch collection legal concepts", { cause: error }));
  }

  return { data: { collection, legalConcepts }, errors };
};
