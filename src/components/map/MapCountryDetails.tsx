import { ReactNode, useContext } from "react";

import { PageLink } from "@/components/atoms/pageLink/PageLink";
import { MAP_EXCLUDE_COUNTRIES } from "@/constants/map";
import { ThemeContext } from "@/context/ThemeContext";
import { TLabelCategoryValue, TWorldMapCountryData } from "@/types";
import { getGeographySlug } from "@/utils/geography";

interface IProps {
  countryData: TWorldMapCountryData;
  fallbackName?: string;
  selectedCategory: TLabelCategoryValue;
}

export const MapCountryDetails = ({ countryData, fallbackName, selectedCategory }: IProps) => {
  const { themeConfig } = useContext(ThemeContext);

  let cardContent: ReactNode = <p>No litigation data available</p>;

  if (!countryData || MAP_EXCLUDE_COUNTRIES.includes(countryData.label?.id)) {
    cardContent = <p>We do not have any information for this area yet.</p>;
  } else {
    const categoriesWithCounts = themeConfig.searchCategories
      .map((category) => ({ category, count: countryData.counts[category] ?? 0 }))
      .filter(({ category, count }) => count > 0 && (selectedCategory === null || selectedCategory === category));

    if (categoriesWithCounts.length > 0) {
      const slug = getGeographySlug(countryData.label);

      cardContent = (
        <>
          <div className="my-1">
            {categoriesWithCounts.map(({ category, count }) => (
              <p key={category}>
                {category}: {count}
              </p>
            ))}
          </div>
          <p>
            <PageLink
              href={`/geographies/${slug}`}
              className="text-text-brand hover:underline"
              data-ph-capture-attribute-link-purpose="map-view-more"
              data-ph-capture-attribute-country={slug}
            >
              View more
            </PageLink>
          </p>
        </>
      );
    }
  }

  return (
    <div className="text-sm text-text-secondary leading-5">
      {(countryData || fallbackName) && <p className="text-text-primary font-medium">{countryData?.label.value ?? fallbackName}</p>}
      {cardContent}
    </div>
  );
};
