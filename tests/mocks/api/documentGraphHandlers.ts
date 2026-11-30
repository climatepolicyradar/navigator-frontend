import { http, HttpResponse } from "msw";

import { TGraphDocument } from "@/api/documentGraph";

export const documentGraphHandler = (slug: string, overrides: Partial<{ status: number; body: TGraphDocument }> = {}) =>
  http.get(`${process.env.CONCEPTS_API_URL}/search/documents/:path`, ({ params }) => {
    if (params.path !== `${slug}:graph`) return undefined;
    if (overrides.status && overrides.status !== 200) {
      return HttpResponse.json({ detail: "error" }, { status: overrides.status });
    }
    return HttpResponse.json({ data: overrides.body });
  });
