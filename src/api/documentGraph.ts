/*
 * The search API's document graph: one document by slug, plus whichever
 * parents and children its include paths reach.
 * @see GET /search/documents/{slug}:graph
 */

import { TNestedSearchLabel } from "@/types";

type TDirection = "parents" | "children";
export type TIncludePath = Exclude<TDirection | `${TDirection}.${TDirection}`, "children.parents">;

export type TGraphDocumentType = "collection" | "principal" | "document";
export type TGraphSource = { type: "cdn"; url: string } | { type: "external"; url: string };

export type TGraphAttributes =
  | { type: "project"; id: string; url: string; co_financing_usd: number; fund_spend_usd: number }
  | { type: "litigation_case"; case_number: string | null; provider_id: string; status: string }
  | { type: "litigation_case_document"; action_taken: string | null };

export type TGraphAttribution = {
  provider: string;
  text: string;
  image_url: string | null;
  url: string | null;
};

export type TGraphLabel = {
  id: string;
  value: string | null;
  relationship: string;
  mention_count: number | null;
};

export type TGraphEvent = {
  timestamp: string | null;
  value: string;
};

export type TGraphDocument = {
  id: string;
  type: TGraphDocumentType;
  slug: string | null;
  title: string | null;
  description: string | null;
  published_date: string | null;
  last_updated_date: string | null;
  source: TGraphSource | null;
  variant: string | null;
  attributes: TGraphAttributes | null;
  attribution: TGraphAttribution | null;
  labels: TGraphLabel[];
  taxonomy: TNestedSearchLabel[] | null;
  events: TGraphEvent[];
  parents: TGraphDocument[] | null;
  children: TGraphDocument[] | null;
};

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
