import { ID_SEPARATOR } from "@/constants/chars";
import { TAttributionCategory, TGraphDocument, TGraphLabel } from "@/types";

export const labels = (document: TGraphDocument, relationship: string): TGraphLabel[] => {
  return document.labels.filter((label) => label.relationship === relationship);
};

export const labelValues = (document: TGraphDocument, relationship: string): string[] => {
  return labels(document, relationship).map((label) => label.value);
};

export const category = (document: TGraphDocument): TAttributionCategory => {
  return labels(document, "category")[0]?.value as TAttributionCategory;
};

export const geographies = (document: TGraphDocument): TGraphLabel[] => {
  return labels(document, "geography").filter((label) => label.type !== "region");
};

export const languageIsoCodes = (document: TGraphDocument): string[] => {
  return labels(document, "language").map((label) => label.id.split(ID_SEPARATOR)[1]);
};

export const documentType = (document: TGraphDocument): string | null => {
  return labels(document, "entity_type").find((label) => ["entity_type", "document_type"].includes(label.type))?.value ?? null;
};
