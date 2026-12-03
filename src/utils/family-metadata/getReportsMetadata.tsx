import { Geographies } from "@/components/molecules/geographies/Geographies";
import { EN_DASH } from "@/constants/chars";
import { IMetadata, TPrincipal } from "@/types";
import { getTopicsMetadataItem } from "@/utils/family-metadata/getTopicsMetadataItem";
import { documentType, geographies, labelValues } from "@/utils/labels";
import { getYear } from "@/utils/timedate";

export function getReportsMetadata(family: TPrincipal): IMetadata[] {
  const metadata = [];

  const year = getYear(family.published_date);
  const type = family.children[0] ? documentType(family.children[0]) : null;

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

  if (labelValues(family, "author_type").length) {
    metadata.push({
      label: "Author Type",
      value: labelValues(family, "author_type").join(", "),
    });
  }
  if (labelValues(family, "author").length) {
    metadata.push({
      label: "Author",
      value: labelValues(family, "author").join(", "),
    });
  }

  /* Document Type */
  metadata.push({
    label: "Type",
    value: type || EN_DASH,
  });

  /* Topics */
  const topics = getTopicsMetadataItem(family);
  if (topics) metadata.push(topics);

  return metadata;
}
