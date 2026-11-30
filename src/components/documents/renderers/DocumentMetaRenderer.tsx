import { TGraphDocument } from "@/api/documentGraph";
import { McfFamilyMeta } from "@/components/document/McfFamilyMeta";
import { DocumentMeta } from "@/components/documents/DocumentMeta";
import { getApprovedYearFromEvents } from "@/helpers/getApprovedYearFromEvents";
import { category, documentType, documentTypeLabel, familyMetadata, geographies } from "@/utils/documentGraph";

export const DocumentMetaRenderer = ({ family, isMain, document }: { family: TGraphDocument; isMain: boolean; document: TGraphDocument }) => {
  const familyCategory = category(family);
  const firstDocument = family.children?.[0];
  const document_type = firstDocument ? documentType(firstDocument) : undefined;

  const mcfFamilyMetadata = {
    geographies: geographies(family),
    approval_date: getApprovedYearFromEvents(family),
    ...familyMetadata(family),
    category: familyCategory,
    document_type: [document_type],
    fund: documentTypeLabel(family),
  };

  if (familyCategory !== "Multilateral Climate Fund project") {
    return <DocumentMeta family={family} isMain={isMain} document={document} document_type={document_type} />;
  }

  return <McfFamilyMeta family={family} metadata={mcfFamilyMetadata} />;
};
