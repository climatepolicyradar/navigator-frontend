import { TGraphDocument } from "@/api/documentGraph";
import { Geographies } from "@/components/molecules/geographies/Geographies";
import { EN_DASH } from "@/constants/chars";
import { months } from "@/constants/timedate";
import { IFamilyDocumentTopics, IMetadata } from "@/types";
import { familyMetadata, geographies } from "@/utils/documentGraph";
import { getTopicsMetadataItem } from "@/utils/family-metadata/getTopicsMetadataItem";
import { formatDate, getYear, padNumber } from "@/utils/timedate";
import { familyTopicsHasTopics } from "@/utils/topics/familyTopicsHasTopics";

export function getLawsPolicyMetadata(family: TGraphDocument, familyTopics: IFamilyDocumentTopics | null): IMetadata[] {
  const metadata = [];

  const year = getYear(family.published_date);

  /* Year */
  metadata.push({
    label: "Year",
    value: year ?? EN_DASH,
  });

  /* Most recent update */
  const latestEvent = family.events[0];
  if (latestEvent?.timestamp) {
    // TODO refactor all dates displayed into a single component
    const [year, day, month] = formatDate(latestEvent.timestamp);
    if (year) {
      const monthDisplay = padNumber(months.indexOf(month) + 1);
      metadata.push({
        label: "Most recent update",
        value: `${day}/${monthDisplay}/${year}`,
      });
    }
  }

  /* Geography */
  if (geographies(family).length > 0) {
    metadata.push({
      label: "Geography",
      value: <Geographies geographyLabels={geographies(family)} />,
    });
  }

  /* Metadata */
  if (familyMetadata(family)?.topic?.length) {
    metadata.push({
      label: "Response areas",
      value: familyMetadata(family).topic.join(", "),
    });
  }
  if (familyMetadata(family)?.sector?.length) {
    metadata.push({
      label: "Sectors",
      value: familyMetadata(family).sector.join(", "),
    });
  }

  /* Topics */
  if (familyTopicsHasTopics(familyTopics)) {
    const topics = getTopicsMetadataItem(familyTopics);
    if (topics) metadata.push(topics);
  }

  return metadata;
}
