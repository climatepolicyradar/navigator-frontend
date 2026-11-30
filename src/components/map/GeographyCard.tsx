import { ReactNode, useContext } from "react";

import { Card } from "@/components/atoms/card/Card";
import { ThemeContext } from "@/context/ThemeContext";
import { TWorldMapCountryData } from "@/types";

import { PageLink } from "../atoms/pageLink/PageLink";

const NO_DATA_COUNTRIES = ["country::ATA", "country::ESH"];

interface IProps {
  countryData: TWorldMapCountryData;
}

export const GeographyCard = ({ countryData }: IProps) => {
  const { themeConfig } = useContext(ThemeContext);
  const { label, counts } = countryData;

  let cardContent: ReactNode = <p>No litigation data available</p>;

  if (NO_DATA_COUNTRIES.includes(label.id)) {
    cardContent = <p>We do not have any information for this area yet.</p>;
  } else {
    const categoriesWithCounts = themeConfig.searchCategories
      .map((category) => ({ category, count: counts[category] ?? 0 }))
      .filter(({ count }) => count > 0);

    if (categoriesWithCounts.length > 0) {
      cardContent = (
        <>
          <div className="my-2">
            {categoriesWithCounts.map(({ category, count }) => (
              <p key={category}>
                {category}: {count}
              </p>
            ))}
          </div>
          <p>
            <PageLink
              href={`/geographies/TODO`}
              className="text-text-brand hover:underline"
              data-ph-capture-attribute-link-purpose="map-view-more"
              data-ph-capture-attribute-country="SLUG TODO"
            >
              View more
            </PageLink>
          </p>
        </>
      );
    }
  }

  return (
    <div className="text-base text-text-secondary leading-6">
      <p className="text-text-primary font-medium">{label.value}</p>
      {cardContent}
    </div>
  );
};
