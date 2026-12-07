import { IMetadata, TPrincipal } from "@/types";
import { getLawsPolicyMetadata } from "@/utils/family-metadata/getLawsPolicyMetadata";
import { getLitigationMetadata } from "@/utils/family-metadata/getLitigationMetadata";
import { getMCFMetadata } from "@/utils/family-metadata/getMCFMetadata";
import { getReportsMetadata } from "@/utils/family-metadata/getReportsMetadata";
import { getUNFCCCMetadata } from "@/utils/family-metadata/getUNFCCCMetadata";
import { category } from "@/utils/labels";

// Format the family metadata into a shape suitable for the MetadataBlock component
export const getFamilyMetadata = (family: TPrincipal): IMetadata[] => {
  const familyMetadata = [];

  switch (category(family)) {
    case "Litigation":
      familyMetadata.push(...getLitigationMetadata(family));
      break;
    case "Law":
    case "Policy":
      familyMetadata.push(...getLawsPolicyMetadata(family));
      break;
    case "Multilateral Climate Fund project":
      familyMetadata.push(...getMCFMetadata(family));
      break;
    case "UN submission":
    case "Global Stocktake":
      familyMetadata.push(...getUNFCCCMetadata(family));
      break;
    case "Report":
      familyMetadata.push(...getReportsMetadata(family));
      break;
    default:
      break;
  }

  return familyMetadata;
};
