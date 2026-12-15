/* eslint-disable no-console */
import fs from "fs";

import { GetServerSideProps, InferGetServerSidePropsType } from "next";
import dynamic from "next/dynamic";
import React, { useEffect, useState } from "react";

import { DEFAULT_FEATURES } from "@/constants/features";
import { withEnvConfig } from "@/context/EnvConfig";
import { FeatureFlagsContext } from "@/context/FeatureFlagsContext";
import { FeaturesContext } from "@/context/FeaturesContext";
import { useFeatures } from "@/hooks/useFeatures";
import { TFeatures } from "@/types";
import { getAllCookies } from "@/utils/cookies";
import { getFeatureFlags } from "@/utils/featureFlags";

/*
// This is a dynamic page to generate pages based on the routes.json file
// For each theme we must define the list of routes and supply a contentPath
// The content is rendered on the server per request, so runtime env config is available
*/

type TPage = {
  title: string;
  path: string;
  contentPath: string;
};

interface IProps {
  page: TPage;
}

export default function Page({ page }: InferGetServerSidePropsType<typeof getServerSideProps>) {
  // const [configFeatures, setConfigFeatures] = useState<TConfigFeatures>(DEFAULT_CONFIG_FEATURES);
  const [featureFlags, setFeatureFlags] = useState<TFeatures>(DEFAULT_FEATURES);
  const { features } = useFeatures(featureFlags);

  const loadFeatureFlags = () => {
    const allCookies = getAllCookies();
    const retrievedFeatureFlags = getFeatureFlags(allCookies);
    setFeatureFlags(retrievedFeatureFlags);
  };

  // Feature flags are read from cookies, so can only be loaded client-side
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadFeatureFlags();
  }, []);

  const DynamicComponent = dynamic(
    () =>
      import(`../../themes/${process.env.THEME}/pages/${page.contentPath}`).catch((): { default: React.ComponentType } => ({ default: () => null })),
    {
      ssr: true,
    }
  );

  return (
    <FeatureFlagsContext.Provider value={featureFlags}>
      <FeaturesContext.Provider value={features}>
        {/* We accept this limitation as our static pages are very limited in their interactivity - i.e. there is very little remounting */}
        {/* eslint-disable-next-line react-hooks/static-components */}
        <DynamicComponent />
      </FeaturesContext.Provider>
    </FeatureFlagsContext.Provider>
  );
}

export const getServerSideProps: GetServerSideProps<IProps> = async (context) => {
  context.res.setHeader("Cache-Control", "public, max-age=3600, immutable");

  const currentPath = context.params?.page;

  // Read the JSON file based on the environment variable
  const filePath = `./themes/${process.env.THEME}/routes.json`;
  let jsonData: TPage[] = [];
  try {
    jsonData = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch (err) {
    console.group("[page] getServerSideProps() catch");
    if (err instanceof Error && (err as NodeJS.ErrnoException).code === "ENOENT") {
      // Handle the case where the file does not exist
      console.error("File not found");
      console.error("at :" + filePath);
    } else {
      // Handle other readFileSync errors
      console.error("Error reading the file", err);
      console.error("at :" + filePath);
    }
    console.groupEnd();
  }

  // Find the specific data for the dynamic route
  const page = jsonData.find((page) => page.path === currentPath);

  // If no data is found, return not found to redirect to a 404 page
  if (!page) {
    return {
      notFound: true,
    };
  }

  return {
    props: withEnvConfig({
      page,
    }),
  };
};
