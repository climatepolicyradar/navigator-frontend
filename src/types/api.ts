export type TApiItemResponse<T = unknown> = {
  data: T;
};

type TApiMetadata<Key extends string> = {
  [K in Key]?: string[];
};

export const API_FAMILY_METADATA_KEY = [
  "author_type",
  "author",
  "document_type",
  "framework",
  "hazard",
  "id",
  "instrument",
  "keyword",
  "sector",
  "topic",
  // Litigation specific
  "case_number",
  "concept_preferred_label",
  "core_object",
  "original_case_name",
  "status",
  // MCF specific
  "focal_area",
  "implementing_agency",
  "project_id",
  "project_url",
  "project_value_co_financing",
  "project_value_fund_spend",
  "result_area",
  "theme",
] as const;
export type TApiFamilyMetadataKey = (typeof API_FAMILY_METADATA_KEY)[number];
export type TApiFamilyMetadata = TApiMetadata<TApiFamilyMetadataKey>;

export type TApiLoadingStatus = "idle" | "loading" | "success" | "error";

export type TApiFamilyConcept = {
  id: string;
  ids: string[];
  type: string;
  relation: string;
  preferred_label: string;
  subconcept_of_labels: string[];
};
