import groupBy from "lodash/groupBy";
import sortBy from "lodash/sortBy";
import { useContext, useMemo } from "react";

import { TGraphDocument } from "@/api/documentGraph";
import { TBreadcrumbLink } from "@/components/breadcrumbs/Breadcrumbs";
import { ID_SEPARATOR } from "@/constants/chars";
import { FeaturesContext } from "@/context/FeaturesContext";
import { useText } from "@/hooks/useText";
import { IMetadata } from "@/types";
import { category, geographies } from "@/utils/documentGraph";
import { getFamilyHeader } from "@/utils/family-header/getFamilyHeader";
import { getGeographySlug } from "@/utils/geography";
import { isSystemGeo } from "@/utils/isSystemGeo";

type FamilyPageHeaderData = {
  pageHeaderMetadata: IMetadata[];
  breadcrumbGeography: TBreadcrumbLink | null;
  breadcrumbParentGeography: TBreadcrumbLink | null;
};

export const useFamilyPageHeaderData = (family: TGraphDocument): FamilyPageHeaderData => {
  const features = useContext(FeaturesContext);
  const { getCategoryTextLookup } = useText();
  const getCategoryText = getCategoryTextLookup(category(family));

  return useMemo(() => {
    const familyGeographies = geographies(family);
    /* Geographies breadcrumbs */

    let breadcrumbGeography: TBreadcrumbLink = null;
    let breadcrumbParentGeography: TBreadcrumbLink = null;

    if (familyGeographies.length > 0) {
      const groupedGeographies = groupBy(sortBy(familyGeographies, "value"), "type");

      if (groupedGeographies.country?.length > 0) {
        // Must have at least a country to have breadcrumbs
        const country = groupedGeographies.country[0];

        const countrySlug = getGeographySlug(country);
        const subdivision = features.subdivisions ? groupedGeographies.subdivision?.[0] : undefined;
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

    return {
      pageHeaderMetadata: getFamilyHeader({ family, getCategoryText }),
      breadcrumbGeography,
      breadcrumbParentGeography,
    };
  }, [family, features.subdivisions, getCategoryText]);
};
