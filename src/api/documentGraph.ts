/*
 * The search API's document graph: one document by slug, plus whichever
 * parents and children its include paths reach.
 * @see GET /search/documents/{slug}:graph
 */

import { TGraphDocument, TIncludePath } from "@/types";

interface IFetchDocumentGraphParams {
  apiUrl: string;
  slug: string;
  include: TIncludePath[];
  taxonomy: string[];
}

/** Fetch a document's graph, or null when no displayable document has that slug. */
export const fetchDocumentGraph = async ({ apiUrl, slug, include, taxonomy }: IFetchDocumentGraphParams): Promise<TGraphDocument | null> => {
  const url = new URL(`${apiUrl.replace(/\/$/, "")}/search/documents/${encodeURIComponent(slug)}:graph`);
  taxonomy.forEach((pattern) => url.searchParams.append("taxonomy", pattern));
  include.forEach((path) => url.searchParams.append("include", path));

  const res = await fetch(url);
  if (res.status === 404) return null;
  if (!res.ok) throw Object.assign(new Error(`Search API error: ${res.status}`), { status: res.status });

  const { data } = (await res.json()) as { data: TGraphDocument };
  return data;
};
