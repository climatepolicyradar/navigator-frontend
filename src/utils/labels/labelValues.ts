import { TGraphDocument } from "@/types";

export const labelValues = (document: TGraphDocument, relationship: string): string[] =>
  document.labels.filter((label) => label.relationship === relationship).map((label) => label.value);
