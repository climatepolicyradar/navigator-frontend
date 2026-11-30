import { http, HttpResponse } from "msw";

import { FAMILY_NEW_STUB } from "@/stubs/familyNewStub";

export const searchDocumentsHandler = (overrides: Partial<{ status: number; body: unknown }> = {}) =>
  http.get(`${process.env.CONCEPTS_API_URL}/search/documents/${FAMILY_NEW_STUB.id}`, () => {
    if (overrides.status && overrides.status !== 200) {
      return HttpResponse.json({ detail: "error" }, { status: overrides.status });
    }
    return HttpResponse.json({
      data: overrides.body ?? {
        id: FAMILY_NEW_STUB.id,
        title: FAMILY_NEW_STUB.title,
        description: null,
        labels: [],
        documents: [],
        items: [],
        attributes: {},
      },
    });
  });
