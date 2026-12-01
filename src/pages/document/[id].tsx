import { GetServerSideProps, InferGetServerSidePropsType } from "next";

import { getFamilyData } from "@/bff/methods/getFamilyData";
import { FamilyPage as FamilyPageUI } from "@/components/pages/familyPage";
import { ROBOTS_BLOCKED_SLUGS, X_ROBOTS_TAG_NOINDEX_VALUE } from "@/constants/robots";
import { withEnvConfig } from "@/context/EnvConfig";
import themeConfig from "@/themes/config";
import { TTheme } from "@/types";
import { themeCriteria } from "@/utils/documentGraph";
import { getFeatureFlags } from "@/utils/featureFlags";
import { getFeatures } from "@/utils/features";
import { getSiteDecision } from "@/utils/getDocumentSites";

/*
  # DEV NOTES
  - This page displays a single document family and its associated documents, meta data, targets, and events.
  - Families can contain multiple documents, often referred to as 'physical documents'.
  - The 'physical document' view is within the folder: src/pages/documents/[id].tsx.
*/

const FamilyPage = ({ ...props }: InferGetServerSidePropsType<typeof getServerSideProps>) => {
  return <FamilyPageUI key={props.family.slug} {...props} />;
};

export default FamilyPage;

export const getServerSideProps = (async (context) => {
  context.res.setHeader("Cache-Control", "public, max-age=3600, immutable");

  const slug = context.params.id as string;
  if ((ROBOTS_BLOCKED_SLUGS as readonly string[]).includes(slug)) {
    context.res.setHeader("X-Robots-Tag", X_ROBOTS_TAG_NOINDEX_VALUE);
  }

  const theme = process.env.THEME as TTheme;
  const featureFlags = getFeatureFlags(context.req.cookies);
  const features = getFeatures(themeConfig, featureFlags);

  const family = await getFamilyData(slug);
  if (family === null) return { notFound: true };

  const siteDecision = getSiteDecision(themeCriteria(family), theme, `/document/${slug}`);

  if (siteDecision.action === "not_found") {
    return { notFound: true };
  }
  if (siteDecision.action === "redirect") {
    return { redirect: { destination: siteDecision.destination, permanent: true } };
  }

  return {
    props: withEnvConfig({
      family,
      canonicalUrl: siteDecision.canonicalUrl,
      features,
      theme,
    }),
  };
}) satisfies GetServerSideProps;
