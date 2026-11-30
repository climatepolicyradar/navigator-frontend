import { fetchDocumentGraph, TGraphDocument } from "@/api/documentGraph";
import { ApiClient } from "@/api/http-common";
import { loadTaxonomy } from "@/api/taxonomy";
import { loadLegalConcepts } from "@/bff/methods/loadLegalConcepts";
import { IFamilyDocumentTopics, ISearchDocumentResponse, TFamilyPresentationalResponse, TNestedSearchLabel, TSearchQueryGroup } from "@/types";
import { TLegalConcepts } from "@/utils/buildConceptHierarchy";
import { themeCriteria } from "@/utils/documentGraph";
import { pruneTaxonomy } from "@/utils/filters/pruneTaxonomy";
import { flattenCountedLabels } from "@/utils/labels/flattenCountedLabels";
import { processSearchDocumentTopics } from "@/utils/topics/processSearchDocumentTopics";

const counted = (taxonomy: TNestedSearchLabel[]): TNestedSearchLabel[] => (flattenCountedLabels(taxonomy).length > 0 ? pruneTaxonomy(taxonomy) : []);

export const getFamilyData = async (slug: string): Promise<TFamilyPresentationalResponse> => {
  const errors: Error[] = [];
  const apiClient = new ApiClient(process.env.CONCEPTS_API_URL);

  let family: TGraphDocument | null;
  try {
    family = await fetchDocumentGraph({
      apiUrl: process.env.CONCEPTS_API_URL,
      slug,
      include: ["parents", "parents.children", "children"],
    });
  } catch (error) {
    errors.push(new Error("Failed to fetch family data", { cause: error }));
    return { data: null, errors };
  }

  if (family?.type !== "principal") return { data: null, errors };

  let legalConcepts: TLegalConcepts = {};
  try {
    legalConcepts = await loadLegalConcepts([family]);
  } catch (error) {
    errors.push(new Error("Failed to fetch family legal concepts", { cause: error }));
  }

  let familyTopics: IFamilyDocumentTopics | null = null;
  try {
    const memberDocumentsFilter: TSearchQueryGroup = {
      op: "and",
      filters: [
        { field: "principal_id", op: "contains", value: family.id },
        { field: "id", op: "not_contains", value: family.id },
      ],
    };
    const [documentApiResponse, taxonomy] = await Promise.all([
      apiClient.get<ISearchDocumentResponse>(`/search/documents/${family.id}`),
      loadTaxonomy(process.env.CONCEPTS_API_URL, { patterns: ["**/concept::*"], filters: memberDocumentsFilter }),
    ]);
    // http-common's get() returns error.response rather than throwing for Axios errors,
    // so we must check the status explicitly rather than relying on catch for non-2xx responses.
    if (documentApiResponse?.status === 200) {
      familyTopics = processSearchDocumentTopics(documentApiResponse.data.data, counted(taxonomy));
    } else if (documentApiResponse?.status === 500) {
      errors.push(new Error("Failed to fetch family topics data"));
    }
  } catch (error) {
    errors.push(new Error("Failed to fetch family topics data", { cause: error }));
  }

  return {
    data: { family, familyTopics, legalConcepts, themeCriteria: themeCriteria(family) },
    errors,
  };
};
