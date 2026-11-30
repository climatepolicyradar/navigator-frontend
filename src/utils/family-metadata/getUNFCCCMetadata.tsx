import { TGraphDocument } from "@/api/documentGraph";
import { Geographies } from "@/components/molecules/geographies/Geographies";
import { EN_DASH } from "@/constants/chars";
import { IFamilyDocumentTopics, IMetadata } from "@/types";
import { documentType, familyMetadata, geographies } from "@/utils/documentGraph";
import { getTopicsMetadataItem } from "@/utils/family-metadata/getTopicsMetadataItem";
import { getYear } from "@/utils/timedate";
import { familyTopicsHasTopics } from "@/utils/topics/familyTopicsHasTopics";

export function getUNFCCCMetadata(family: TGraphDocument, familyTopics: IFamilyDocumentTopics | null): IMetadata[] {
  const metadata = [];

  const year = getYear(family.published_date);
  const document_type = family.children?.[0] ? documentType(family.children[0]) : null;

  /* Year */
  metadata.push({
    label: "Year",
    value: year ?? EN_DASH,
  });

  /* Geography */
  if (geographies(family).length > 0) {
    metadata.push({
      label: "Geography",
      value: <Geographies geographyLabels={geographies(family)} />,
    });
  }

  /* Document Type */
  metadata.push({
    label: "Type",
    value: document_type || EN_DASH,
  });

  if (familyMetadata(family)?.author_type) {
    metadata.push({
      label: "Author Type",
      value: familyMetadata(family)?.author_type.join(", ") || EN_DASH,
    });
  }

  if (familyMetadata(family)?.author) {
    metadata.push({
      label: "Author",
      value: familyMetadata(family)?.author.join(", ") || EN_DASH,
    });
  }

  /* Topics */
  if (familyTopicsHasTopics(familyTopics)) {
    const topics = getTopicsMetadataItem(familyTopics);
    if (topics) metadata.push(topics);
  }

  return metadata;
}
