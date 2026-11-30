import { TGraphDocument } from "@/api/documentGraph";
import { IFamilyDocumentTopics, IMetadata } from "@/types";
import { TLegalConcepts } from "@/utils/buildConceptHierarchy";
import { category } from "@/utils/documentGraph";
import { getLawsPolicyMetadata } from "@/utils/family-metadata/getLawsPolicyMetadata";
import { getLitigationMetadata } from "@/utils/family-metadata/getLitigationMetadata";
import { getMCFMetadata } from "@/utils/family-metadata/getMCFMetadata";
import { getReportsMetadata } from "@/utils/family-metadata/getReportsMetadata";
import { getUNFCCCMetadata } from "@/utils/family-metadata/getUNFCCCMetadata";

// Format the family metadata into a shape suitable for the MetadataBlock component
export const getFamilyMetadata = (family: TGraphDocument, familyTopics: IFamilyDocumentTopics | null, legalConcepts: TLegalConcepts): IMetadata[] => {
  const familyMetadata = [];

  switch (category(family)) {
    case "Litigation":
      familyMetadata.push(...getLitigationMetadata(family, familyTopics, legalConcepts));
      break;
    case "Law":
      familyMetadata.push(...getLawsPolicyMetadata(family, familyTopics));
      break;
    case "Multilateral Climate Fund project":
      familyMetadata.push(...getMCFMetadata(family, familyTopics));
      break;
    case "UN submission":
    case "Global Stocktake":
      familyMetadata.push(...getUNFCCCMetadata(family, familyTopics));
      break;
    case "Report":
      familyMetadata.push(...getReportsMetadata(family, familyTopics));
      break;
    default:
      break;
  }

  return familyMetadata;
};
