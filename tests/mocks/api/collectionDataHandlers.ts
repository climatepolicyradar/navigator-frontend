import { http, HttpResponse } from "msw";

export const testCollectionSlug = "test-collection-slug";
export const testCollectionImportId = "collection-1";

// Used for a family's parent collection fetch in getFamilyData (fetched by import id).
export const dataInCollectionHandler = (overrides: Partial<{ status: number; body: unknown }> = {}) =>
  http.get(`${process.env.CONCEPTS_API_URL}/data-in/documents/${testCollectionImportId}`, () => {
    if (overrides.status && overrides.status !== 200) {
      return HttpResponse.json({ detail: "error" }, { status: overrides.status });
    }
    return HttpResponse.json({
      data: overrides.body ?? {
        id: testCollectionImportId,
        title: "Test Collection",
        description: null,
        attributes: { deprecated_slug: testCollectionSlug },
        labels: [],
        items: [],
        documents: [],
      },
    });
  });
