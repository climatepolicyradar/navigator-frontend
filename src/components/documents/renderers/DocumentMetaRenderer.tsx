import { McfFamilyMeta } from "@/components/document/McfFamilyMeta";
import { DocumentMeta } from "@/components/documents/DocumentMeta";
import { TPrincipalDocument } from "@/types";
import { labelValues } from "@/utils/labels/labelValues";

type TProps = {
  isMain: boolean;
  document: TPrincipalDocument;
};

export const DocumentMetaRenderer = ({ isMain, document }: TProps) => {
  const [family] = document.parents;
  const category = labelValues(family, "category")[0];
  const document_type = document.labels.find((label) => label.type === "entity_type")?.value ?? null;

  if (category !== "Multilateral Climate Fund project") {
    return <DocumentMeta isMain={isMain} document={document} document_type={document_type} />;
  }

  return <McfFamilyMeta document={document} />;
};
