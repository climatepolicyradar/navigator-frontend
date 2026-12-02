import groupBy from "lodash/groupBy";
import sortBy from "lodash/sortBy";
import { useContext, useMemo } from "react";

import { TBreadcrumbLink } from "@/components/breadcrumbs/Breadcrumbs";
import { ID_SEPARATOR } from "@/constants/chars";
import { FeaturesContext } from "@/context/FeaturesContext";
import { useText } from "@/hooks/useText";
import { IMetadata, TFamilyPublic, TLabel } from "@/types";
import { getFamilyHeader } from "@/utils/family-header/getFamilyHeader";
import { getGeographySlug } from "@/utils/geography";
import { isSystemGeo } from "@/utils/isSystemGeo";

type FamilyPageHeaderData = {
  pageHeaderMetadata: IMetadata[];
  breadcrumbGeography: TBreadcrumbLink | null;
  breadcrumbParentGeography: TBreadcrumbLink | null;
};

type TBreadcrumbGeographies = Pick<FamilyPageHeaderData, "breadcrumbGeography" | "breadcrumbParentGeography">;

export const getBreadcrumbGeographies = (geographies: TLabel[], subdivisions: boolean): TBreadcrumbGeographies => {
  let breadcrumbGeography: TBreadcrumbLink = null;
  let breadcrumbParentGeography: TBreadcrumbLink = null;

  if (geographies.length > 0) {
    const groupedGeographies = groupBy(sortBy(geographies, "value"), "type");

    if (groupedGeographies.country?.length > 0) {
      // Must have at least a country to have breadcrumbs
      const country = groupedGeographies.country[0];

      const countrySlug = getGeographySlug(country);
      const subdivision = subdivisions ? groupedGeographies.subdivision?.[0] : undefined;
      const subdivisionSlug = subdivision ? getGeographySlug(subdivision) : null;

      if (subdivision && subdivisionSlug && countrySlug) {
        // Includes a subdivision
        breadcrumbGeography = { label: subdivision.value, href: `/geographies/${subdivisionSlug}` };
        breadcrumbParentGeography = { label: country.value, href: `/geographies/${countrySlug}` };
      } else {
        // Countries only
        if (countrySlug && !isSystemGeo(country.id.split(ID_SEPARATOR)[1]))
          breadcrumbGeography = { label: country.value, href: `/geographies/${countrySlug}` };
      }
    }
  }

  return { breadcrumbGeography, breadcrumbParentGeography };
};

export const useFamilyPageHeaderData = (family: TFamilyPublic): FamilyPageHeaderData => {
  const features = useContext(FeaturesContext);
  const { getCategoryTextLookup } = useText();
  const getCategoryText = getCategoryTextLookup(family.attribution.category);

  return useMemo(
    () => ({
      pageHeaderMetadata: getFamilyHeader({ family, getCategoryText }),
      ...getBreadcrumbGeographies(family.geographies, features.subdivisions),
    }),
    [family, features.subdivisions, getCategoryText]
  );
};
