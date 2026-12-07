import orderBy from "lodash/orderBy";

import { Geographies } from "@/components/molecules/geographies/Geographies";
import { EN_DASH } from "@/constants/chars";
import { months } from "@/constants/timedate";
import { IMetadata, TPrincipal } from "@/types";
import { getTopicsMetadataItem } from "@/utils/family-metadata/getTopicsMetadataItem";
import { geographies, labelValues } from "@/utils/labels";
import { formatDate, getYear, padNumber } from "@/utils/timedate";

export function getLawsPolicyMetadata(family: TPrincipal): IMetadata[] {
  const metadata = [];

  const year = getYear(family.published_date);

  /* Year */
  metadata.push({
    label: "Year",
    value: year ?? EN_DASH,
  });

  /* Most recent update */
  const latestEvent = orderBy(
    family.events.filter((event) => event.timestamp),
    ["timestamp"],
    ["desc"]
  )[0];
  if (latestEvent) {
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
  if (labelValues(family, "topic").length) {
    metadata.push({
      label: "Response areas",
      value: labelValues(family, "topic").join(", "),
    });
  }
  if (labelValues(family, "sector").length) {
    metadata.push({
      label: "Sectors",
      value: labelValues(family, "sector").join(", "),
    });
  }

  /* Topics */
  const topics = getTopicsMetadataItem(family);
  if (topics) metadata.push(topics);

  return metadata;
}
