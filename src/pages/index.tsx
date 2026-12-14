import { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import React from "react";

import { fetchSearchPrincipalDocuments } from "@/api/search";
import { Homepage } from "@/components/Themed";
import { QUERY_PARAMS } from "@/constants/queryParams";
import { withEnvConfig } from "@/context/EnvConfig";
import { FeaturesContext } from "@/context/FeaturesContext";
import themeConfig from "@/themes/config";
import { TFeatures, TTheme } from "@/types";
import { getFeatureFlags } from "@/utils/featureFlags";
import { getFeatures } from "@/utils/features";
import { triggerNewSearch } from "@/utils/triggerNewSearch";

interface IProps {
  features: TFeatures;
  principalsCount: number;
  theme: TTheme;
}

const IndexPage = ({ features, principalsCount, theme }: IProps) => {
  const router = useRouter();

  const handleSearchInput = (term: string, filter?: string, filterValue?: string) => {
    triggerNewSearch(router, term, filter, filterValue);
  };

  const handleSearchChange = (type: string, value: any) => {
    // Handle exact_match specially - only include when false
    if (type === QUERY_PARAMS.exact_match) {
      if (value === false) {
        router.query[type] = "false";
      } else {
        delete router.query[type];
      }
    } else {
      router.query[type] = [value];
    }
    router.push({ query: router.query });
  };

  return (
    <FeaturesContext.Provider value={features}>
      <Homepage
        handleSearchInput={handleSearchInput}
        handleSearchChange={handleSearchChange}
        searchInput={(router.query[QUERY_PARAMS.query_string] as string) ?? ""}
        exactMatch={router.query[QUERY_PARAMS.exact_match] !== "false"}
        theme={theme}
        princialsCount={principalsCount}
      />
    </FeaturesContext.Provider>
  );
};

export default IndexPage;

export const getServerSideProps: GetServerSideProps = async (context) => {
  context.res.setHeader("Cache-Control", "public, max-age=3600, immutable");

  const theme = process.env.THEME as TTheme;
  const featureFlags = getFeatureFlags(context.req.cookies);
  const features = getFeatures(themeConfig, featureFlags);

  let principalsCount = 0;
  try {
    const response = await fetchSearchPrincipalDocuments({
      apiUrl: process.env.API_URL,
      themeConfig,
      features,
    });
    principalsCount = response?.total_size || 0;
  } catch (error) {
    throw new Error("Failed to fetch total principals count", error);
  }

  return {
    props: withEnvConfig({
      features,
      theme,
      principalsCount,
    }),
  };
};
