import { TNestedSearchLabel } from "./labels";

type TDirection = "parents" | "children";
export type TIncludePath = Exclude<TDirection | `${TDirection}.${TDirection}`, "children.parents">;

export type TGraphDocumentType = "collection" | "principal" | "document";
export type TGraphExternalSource = { type: "external"; url: string; content_type: string | null };
export type TGraphSource = { type: "cdn"; url: string; source: TGraphExternalSource } | TGraphExternalSource;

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
  type: string;
  value: string;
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

type TWithAttributes<T extends TGraphAttributes["type"]> = TGraphDocument & {
  attributes: Extract<TGraphAttributes, { type: T }>;
};

export type TChildDocument = TGraphDocument & {
  parents: [TGraphDocument & { type: "principal"; children: TGraphDocument[] }];
  type: "document";
};

export type TPrincipal = TGraphDocument & {
  type: "principal";
  parents: TGraphDocument[];
  children: TGraphDocument[];
};

export type TProject = TWithAttributes<"project">;
export type TLitigationCase = TWithAttributes<"litigation_case">;
export type TLitigationCaseDocument = TWithAttributes<"litigation_case_document">;

export const isChildDocument = (document: TGraphDocument): document is TChildDocument => {
  return (
    document.type === "document" &&
    document.parents?.length === 1 &&
    document.parents[0].type === "principal" &&
    document.parents[0].children !== null
  );
};

export const isPrincipal = (document: TGraphDocument): document is TPrincipal => {
  return document.type === "principal" && document.parents !== null && document.children !== null;
};

export const isProject = (document: TGraphDocument): document is TProject => {
  return document.attributes?.type === "project";
};

export const isLitigationCase = (document: TGraphDocument): document is TLitigationCase => {
  return document.attributes?.type === "litigation_case";
};

export const isLitigationCaseDocument = (document: TGraphDocument): document is TLitigationCaseDocument => {
  return document.attributes?.type === "litigation_case_document";
};

export type TLitigationCollection = Omit<TGraphDocument, "children"> & {
  children: TLitigationCase[];
};

export const isLitigationCollection = (document: TGraphDocument): document is TLitigationCollection => {
  return document.type === "collection" && !!document.children?.length && document.children.every(isLitigationCase);
};
