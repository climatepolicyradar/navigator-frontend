import { useQueries, type UseQueryResult } from "@tanstack/react-query";
import { useCallback, useContext } from "react";

import { configureDocumentsFilters, PRINCIPAL_DOCUMENTS_FILTER } from "@/api/search";
import { ID_SEPARATOR } from "@/constants/chars";
import { MAP_GEO_CENTER_POINTS } from "@/constants/map";
import { useEnvConfig } from "@/context/EnvConfig";
import { FeaturesContext } from "@/context/FeaturesContext";
import { ThemeContext } from "@/context/ThemeContext";
import { taxonomyQueryOptions } from "@/hooks/useTaxonomy";
import { TLabelCategoryValue, TNestedSearchLabel, TSearchQueryRule, TWorldMapCountryData, TWorldMapData } from "@/types";

// TODO: Exclude EU, Western Sahara ESH, Antarctica?

const getCategoryFilter = (category: TLabelCategoryValue): TSearchQueryRule => ({
  field: "labels.value.id",
  op: "contains",
  value: ["category", category].join(ID_SEPARATOR),
});

const getInitialCountryCounts = (categories: TLabelCategoryValue[]): TWorldMapCountryData["counts"] =>
  Object.fromEntries(categories.map((category) => [category, 0]));

const buildCountries = (categories: TLabelCategoryValue[], results: TNestedSearchLabel[][]) => {
  const countries: TWorldMapData["countries"] = {};

  results.forEach((regions, resultsIndex) => {
    regions
      .flatMap((region) => region.children)
      .forEach((country) => {
        countries[country.id] ??= {
          label: country,
          counts: getInitialCountryCounts(categories),
          coords: MAP_GEO_CENTER_POINTS[country.id],
        };
        countries[country.id].counts[categories[resultsIndex]] = country.count ?? 0;
      });
  });

  return countries;
};

// Queries and packages up taxonomy data per category + country combination
export const useWorldMapData = (): TWorldMapData => {
  const { API_URL } = useEnvConfig();
  const features = useContext(FeaturesContext);
  const { themeConfig } = useContext(ThemeContext);
  const { searchCategories } = themeConfig;

  const combine = useCallback(
    (results: UseQueryResult<TNestedSearchLabel[]>[]): TWorldMapData => {
      // Only aggregate counts data once all taxonomy API calls are resolved
      if (!results.every((result) => result.isFetched)) return { countries: {}, loaded: false, error: false };
      return {
        countries: buildCountries(
          searchCategories,
          results.map((result) => result.data ?? [])
        ),
        loaded: true,
        error: results.some((result) => result.isError),
      };
    },
    [searchCategories]
  );

  return useQueries({
    queries: searchCategories.map((category) =>
      taxonomyQueryOptions(API_URL, {
        patterns: ["region::*/country::*"],
        filters: configureDocumentsFilters({ op: "and", filters: [PRINCIPAL_DOCUMENTS_FILTER, getCategoryFilter(category)] }, themeConfig, features),
      })
    ),
    combine,
  });
};
