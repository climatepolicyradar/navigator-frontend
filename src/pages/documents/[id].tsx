import { GetServerSideProps, InferGetServerSidePropsType } from "next";
import Head from "next/head";
import { useRouter } from "next/router";
import { useMemo } from "react";

import { getDocumentData } from "@/bff/methods/getDocumentData";
import { FiveColumns } from "@/components/atoms/columns/FiveColumns";
import { Debug } from "@/components/atoms/debug/Debug";
import { DocumentHead } from "@/components/documents/DocumentHead";
import Layout from "@/components/layouts/Main";
import { Section } from "@/components/molecules/section/Section";
import { PassageSearch } from "@/components/organisms/passageSearch/PassageSearch";
import { DEFAULT_DOCUMENT_TITLE } from "@/constants/document";
import { getDocumentDescription } from "@/constants/metaDescriptions";
import { ROBOTS_BLOCKED_SLUGS, X_ROBOTS_TAG_NOINDEX_VALUE } from "@/constants/robots";
import { withEnvConfig } from "@/context/EnvConfig";
import { FeaturesContext } from "@/context/FeaturesContext";
import { TPreviewDocument } from "@/hooks/usePDFPreview";
import themeConfig from "@/themes/config";
import { TGraphDocument, TGraphSource, TTheme, TThemeCriteria } from "@/types";
import { getFeatureFlags } from "@/utils/featureFlags";
import { getFeatures } from "@/utils/features";
import { getSiteDecision } from "@/utils/getDocumentSites";
import { getLitigationDocumentJSONLD } from "@/utils/json-ld/getLitigationDocumentJSONLD";
import { geographies, labelValues } from "@/utils/labels";

/*
  # DEV NOTES
  - This page displays a 'physical' document, which is a single document within a document family.
  - The default view will display a preview of the document if it is a PDF.
  - If there are search matches for the document, the page will display a list of passages that match the search query.
  - If the document is an HTML, the passages will be displayed in a list on the left side of the page but the document will not be displayed.
*/

const themeCriteria = (family: TGraphDocument): TThemeCriteria => ({
  categories: labelValues(family, "category"),
  labelIds: family.labels.map((label) => label.id),
});

const geographyNames = (family: TGraphDocument): string =>
  geographies(family)
    .map((label) => label.value)
    .join(",");

const sourceUrl = (source: TGraphSource | null): string | null => {
  if (source?.type === "cdn") return source.source.content_type === "application/pdf" ? source.url : source.source.url;
  return source?.url ?? null;
};

const sourceContentType = (source: TGraphSource | null): string | null => {
  return (source?.type === "cdn" ? source.source.content_type : source?.content_type) ?? null;
};

const previewDocument = (document: TGraphDocument): TPreviewDocument | null =>
  document.source?.type === "cdn" && document.source.url.toLowerCase().endsWith(".pdf")
    ? { id: document.id, title: document.title, url: document.source.url, contentType: document.source.source.content_type }
    : null;

const DocumentPage = ({ canonicalUrl, document, features, theme }: InferGetServerSidePropsType<typeof getServerSideProps>) => {
  const router = useRouter();
  const preview = useMemo(() => previewDocument(document), [document]);
  const [family] = document.parents;
  const title = document.title || DEFAULT_DOCUMENT_TITLE;

  const handleViewSourceClick = (e: React.FormEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const url = sourceUrl(document.source);
    if (!url) return;
    window.open(url);
  };

  const handleViewOtherDocsClick = (e: React.FormEvent<HTMLButtonElement>) => {
    e.preventDefault();
    router.push({ pathname: `/document/${family.slug}`, query: router.query });
  };

  return (
    <FeaturesContext.Provider value={features}>
      <Layout title={title} description={getDocumentDescription(title)} theme={theme} canonicalUrl={canonicalUrl}>
        <section
          className="pb-8 flex-1 flex flex-col"
          data-analytics-date={family.published_date}
          data-analytics-geography={geographyNames(family)}
          data-analytics-variant={document.variant}
          data-analytics-type={sourceContentType(document.source)}
        >
          <DocumentHead document={document} handleViewOtherDocsClick={handleViewOtherDocsClick} handleViewSourceClick={handleViewSourceClick} />
          <PassageSearch documents={[document]} taxonomy={document.taxonomy} labelsLoaded preview={preview} enablePreview />
        </section>
        {labelValues(family, "category").includes("Litigation") && (
          <Head>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(getLitigationDocumentJSONLD(document)) }} />
          </Head>
        )}
        {features.debug && (
          <FiveColumns>
            <Section key="debug" block="debug" title="Debug">
              <Debug data={document} title="Document" />
            </Section>
          </FiveColumns>
        )}
      </Layout>
    </FeaturesContext.Provider>
  );
};

export default DocumentPage;

export const getServerSideProps = (async (context) => {
  context.res.setHeader("Cache-Control", "public, max-age=3600, immutable");

  const slug = context.params.id as string;
  if ((ROBOTS_BLOCKED_SLUGS as readonly string[]).includes(slug)) {
    context.res.setHeader("X-Robots-Tag", X_ROBOTS_TAG_NOINDEX_VALUE);
  }

  const theme = process.env.THEME as TTheme;
  const featureFlags = getFeatureFlags(context.req.cookies);
  const features = getFeatures(themeConfig, featureFlags);

  const document = await getDocumentData(slug);
  if (!document) return { notFound: true };

  const siteDecision = getSiteDecision(themeCriteria(document.parents[0]), theme, `/documents/${slug}`);

  if (siteDecision.action === "not_found") {
    return { notFound: true };
  }
  if (siteDecision.action === "redirect") {
    return { redirect: { destination: siteDecision.destination, permanent: true } };
  }

  return {
    props: withEnvConfig({
      document,
      canonicalUrl: siteDecision.canonicalUrl,
      features,
      theme,
    }),
  };
}) satisfies GetServerSideProps;
