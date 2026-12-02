import { McfFamilyMeta } from "@/components/document/McfFamilyMeta";
import { DocumentMeta } from "@/components/documents/DocumentMeta";
import { TChildDocument } from "@/types";
import { category } from "@/utils/labels";

type TProps = {
  isMain: boolean;
  document: TChildDocument;
};

export const DocumentMetaRenderer = ({ isMain, document }: TProps) => {
  const [family] = document.parents;

  if (category(family) !== "Multilateral Climate Fund project") {
    return <DocumentMeta isMain={isMain} document={document} />;
  }

  return <McfFamilyMeta document={document} />;
};
