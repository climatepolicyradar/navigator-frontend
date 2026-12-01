import { TGraphDocument, TGraphEvent, TGraphLabel } from "@/api/documentGraph";
import { getDocumentTypeLabel } from "@/bff/methods/getDocumentTypeLabel";
import { ID_SEPARATOR } from "@/constants/chars";
import {
  API_FAMILY_METADATA_KEY,
  TApiFamilyMetadata,
  TApiFamilyMetadataKey,
  TAttributionCategory,
  TLabel,
  TNestedSearchLabel,
  TThemeCriteria,
} from "@/types";
import { buildConceptHierarchy } from "@/utils/buildConceptHierarchy";

export const labelType = (label: TGraphLabel): string => label.id.split(ID_SEPARATOR)[0];

export const labelName = (label: TGraphLabel): string => label.id.split(ID_SEPARATOR).slice(1).join(ID_SEPARATOR);

export const labelValue = (label: TGraphLabel): string => label.value ?? labelName(label);

export const toLabel = (label: TGraphLabel): TLabel => ({
  id: label.id,
  type: labelType(label),
  value: labelValue(label),
});

export const labels = (doc: TGraphDocument, relationship: string): TGraphLabel[] => doc.labels.filter((label) => label.relationship === relationship);

export const labelValues = (doc: TGraphDocument, relationship: string): string[] => labels(doc, relationship).map(labelValue);

export const category = (doc: TGraphDocument): TAttributionCategory => labelValues(doc, "category")[0] as TAttributionCategory;

export const documentType = (doc: TGraphDocument): string | null => labelValues(doc, "entity_type")[0] ?? null;

export const role = (doc: TGraphDocument): string => labelValues(doc, "role")[0]?.toUpperCase() ?? "";

export const languages = (doc: TGraphDocument): string[] => labels(doc, "language").map(labelName);

export const geographies = (doc: TGraphDocument): TLabel[] =>
  labels(doc, "geography")
    .filter((label) => labelType(label) !== "region")
    .map(toLabel);

export const themeCriteria = (doc: TGraphDocument): TThemeCriteria => ({
  categories: labelValues(doc, "category"),
  labelIds: doc.labels.map((label) => label.id),
});

export const documentTypeLabel = (doc: TGraphDocument): string | null => getDocumentTypeLabel(doc.labels.map(toLabel));

const isMetadataKey = (key: string): key is TApiFamilyMetadataKey => API_FAMILY_METADATA_KEY.includes(key as TApiFamilyMetadataKey);

const LEGAL_CONCEPT_PREFERRED_LABEL_TYPES: Record<string, string> = {
  case_category: "category",
};

export const familyMetadata = (doc: TGraphDocument): TApiFamilyMetadata => {
  const result: TApiFamilyMetadata = {};

  doc.labels.forEach((label) => {
    if (isMetadataKey(label.relationship)) {
      result[label.relationship] = [...(result[label.relationship] ?? []), labelValue(label)];
    }
  });

  const projectStatuses = labelValues(doc, "project_status");
  if (projectStatuses.length > 0) result.status = projectStatuses;

  if (category(doc) === "Litigation") {
    result.concept_preferred_label = labels(doc, "legal_concept")
      .map((label) => [LEGAL_CONCEPT_PREFERRED_LABEL_TYPES[labelType(label)] ?? labelType(label), labelValue(label)].join("/"))
      .sort();
  }

  const attributes = doc.attributes;
  if (attributes?.type === "litigation_case") {
    result.id = [attributes.provider_id];
    result.status = [attributes.status];
    if (attributes.case_number) result.case_number = [attributes.case_number];
  }
  if (attributes?.type === "project") {
    result.project_id = [attributes.id];
    result.project_url = [attributes.url];
    result.project_value_co_financing = [attributes.co_financing_usd.toString()];
    result.project_value_fund_spend = [attributes.fund_spend_usd.toString()];
  }

  return result;
};

export const eventType = (doc: TGraphDocument, event: TGraphEvent): string => documentType(doc) ?? event.value;

export const isPdf = (doc: TGraphDocument): boolean => doc.source?.type === "cdn";

export const legalConcepts = (doc: TGraphDocument): TNestedSearchLabel[] => buildConceptHierarchy(doc.taxonomy ?? []);

export const parentFamily = (doc: TGraphDocument): TGraphDocument | undefined => doc.parents?.find((parent) => parent.type === "principal");

const withoutTaxonomy = (doc: TGraphDocument): TGraphDocument => ({
  ...doc,
  taxonomy: null,
  children: doc.children?.map(withoutTaxonomy) ?? null,
});

export const withoutParentTaxonomies = (doc: TGraphDocument): TGraphDocument => ({
  ...doc,
  parents: doc.parents?.map(withoutTaxonomy) ?? null,
});
