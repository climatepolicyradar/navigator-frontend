import { fetchDocumentGraph, TGraphDocument } from "@/api/documentGraph";
import { TDocumentPresentationalResponse } from "@/types";
import { themeCriteria } from "@/utils/documentGraph";

export const getDocumentData = async (slug: string): Promise<TDocumentPresentationalResponse> => {
  const errors: Error[] = [];

  let document: TGraphDocument | null;
  try {
    document = await fetchDocumentGraph({
      apiUrl: process.env.CONCEPTS_API_URL,
      slug,
      include: ["parents", "parents.children"],
    });
  } catch (error) {
    errors.push(new Error("Failed to fetch document data", { cause: error }));
    return { data: null, errors };
  }

  const family = document?.parents?.find((parent) => parent.type === "principal");
  if (document?.type !== "document" || !family) return { data: null, errors };

  return {
    data: { document, family, themeCriteria: themeCriteria(family) },
    errors,
  };
};
