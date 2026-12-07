/*
 * The search API's document graph: one document by slug, plus whichever
 * parents and children its include paths reach.
 * @see GET /search/documents/{slug}:graph
 */

import { get } from "@/api/http-common";
import { TGraphDocument, TIncludePath } from "@/types";

interface IFetchDocumentGraphParams {
  apiUrl: string;
  slug: string;
  include: TIncludePath[];
  taxonomy: string[];
}

/** Fetch a document's graph, or null when no displayable document has that slug. */
export const fetchDocumentGraph = async ({ apiUrl, slug, include, taxonomy }: IFetchDocumentGraphParams): Promise<TGraphDocument | null> => {
  const response = await get<{ data: TGraphDocument }>({
    apiUrl,
    path: `/search/documents/${encodeURIComponent(slug)}:graph`,
    searchParams: { taxonomy, include },
  });
  return response?.data ?? null;
};
