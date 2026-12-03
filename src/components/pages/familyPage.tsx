import { LucideFileText, LucideSearch } from "lucide-react";
import Head from "next/head";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";

import { getDocumentTypeLabel } from "@/bff/methods/getDocumentTypeLabel";
import { FiveColumns } from "@/components/atoms/columns/FiveColumns";
import { Debug } from "@/components/atoms/debug/Debug";
import { Tabs } from "@/components/atoms/tabs/Tabs";
import { CollectionsBlock } from "@/components/blocks/collectionsBlock/CollectionsBlock";
import { DocumentsBlock } from "@/components/blocks/documentsBlock/DocumentsBlock";
import { MetadataBlock } from "@/components/blocks/metadataBlock/MetadataBlock";
import { NoteBlock } from "@/components/blocks/noteBlock/NoteBlock";
import { TextBlock } from "@/components/blocks/textBlock/TextBlock";
import { TopicsBlock } from "@/components/blocks/topicsBlock/TopicsBlock";
import { BreadCrumbs } from "@/components/breadcrumbs/Breadcrumbs";
import Layout from "@/components/layouts/Main";
import { Section } from "@/components/molecules/section/Section";
import { BlocksLayout, TBlockDefinitions } from "@/components/organisms/blocksLayout/BlocksLayout";
import { PageHeader } from "@/components/organisms/pageHeader/PageHeader";
import { PassageSearch } from "@/components/organisms/passageSearch/PassageSearch";
import { FeaturesContext } from "@/context/FeaturesContext";
import { ThemeContext } from "@/context/ThemeContext";
import { useText } from "@/hooks/useText";
import { TFamilyPageBlock, TFeatures, TPrincipal, TPrincipalDrawerTab, TTheme } from "@/types";
import { getFamilyBlocks } from "@/utils/blocks/getFamilyBlocks";
import { getFamilyHeader } from "@/utils/family-header/getFamilyHeader";
import { getFamilyMetadata } from "@/utils/family-metadata/getFamilyMetadata";
import { getBreadcrumbGeographies } from "@/utils/getBreadcrumbGeographies";
import { getFamilyMetaDescription } from "@/utils/getFamilyMetaDescription";
import { getLitigationCaseJSONLD } from "@/utils/json-ld/getLitigationCaseJSONLD";
import { category, conceptTaxonomy, geographies } from "@/utils/labels";
import { pluralise } from "@/utils/pluralise";
import { getPersistedPrincipalDrawerTab, persistPrincipalDrawerTab } from "@/utils/principal/principalTabs";
import { firstCase } from "@/utils/text/firstCase";

interface IProps {
  canonicalUrl: string;
  family: TPrincipal;
  features: TFeatures;
  theme: TTheme;
}

export const FamilyPage = ({ canonicalUrl, family, features, theme }: IProps) => {
  const { themeConfig } = useContext(ThemeContext);
  const [activeTab, setActiveTab] = useState<TPrincipalDrawerTab>("about");
  const [noOfResults, setNumberOfResults] = useState<number>(0);
  const { getCategoryTextLookup } = useText();
  const getCategoryText = getCategoryTextLookup(category(family));
  const concepts = useMemo(() => conceptTaxonomy(family), [family]);

  // The cookie can only be read on the client, so restore the persisted tab after mount.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiveTab(getPersistedPrincipalDrawerTab());
  }, []);

  const changeTab = (tab: TPrincipalDrawerTab) => {
    setActiveTab(tab);
    persistPrincipalDrawerTab(tab);
  };

  const { breadcrumbGeography, breadcrumbParentGeography } = getBreadcrumbGeographies(geographies(family), features.subdivisions);
  const pageHeaderMetadata = getFamilyHeader({ family, getCategoryText });

  /* Blocks */

  const blocksToRender = getFamilyBlocks(themeConfig.pageBlocks.family, features);
  const blockDefinitions: TBlockDefinitions<TFamilyPageBlock> = {
    collections: {
      render: () => <CollectionsBlock key="collections" family={family} />,
      sideBarItem: { display: pluralise(family.parents.length, ["Collection", "Collections"]) },
    },
    debug: {
      render: () => (
        <Section key="debug" block="debug" title="Debug">
          <div className="col-start-1 -col-end-1 flex flex-col gap-2">
            <Debug data={family} title="Family" />
          </div>
        </Section>
      ),
    },
    documents: {
      render: useCallback(() => <DocumentsBlock key="documents" family={family} getCategoryText={getCategoryText} />, [family, getCategoryText]),
    },
    metadata: {
      render: useCallback(() => {
        const metadata = getFamilyMetadata(family);
        if (metadata.length === 0) return null;

        return <MetadataBlock key="metadata" block="metadata" title={`About this ${getCategoryText("familySingular")}`} metadata={metadata} />;
      }, [family, getCategoryText]),
      sideBarItem: { display: "About" },
    },
    note: {
      render: () => <NoteBlock key="note" attribution={family.attribution} />,
    },
    summary: {
      render: () => {
        if (!family.description) return null;

        return (
          <TextBlock key="summary" context="summary-block" block="summary" title="Summary">
            <div className="text-content" dangerouslySetInnerHTML={{ __html: family.description.replace(/\r?\n/g, "<br/>") }} />
          </TextBlock>
        );
      },
    },
    topics: {
      render: useCallback(() => {
        return <TopicsBlock key="topics" family={family} getCategoryText={getCategoryText} />;
      }, [family, getCategoryText]),
    },
  };

  /* Render */
  return (
    <FeaturesContext.Provider value={features}>
      <Layout
        title={family.title}
        description={getFamilyMetaDescription(
          family.description ?? "",
          geographies(family)
            .map((geo) => geo.value)
            .join(", "),
          getDocumentTypeLabel(family.labels)
        )}
        theme={theme}
        canonicalUrl={canonicalUrl}
      >
        <BreadCrumbs
          geography={breadcrumbGeography}
          parentGeography={breadcrumbParentGeography}
          isSubdivision={Boolean(breadcrumbParentGeography)}
          label={family.title}
        />
        <PageHeader title={family.title} metadata={pageHeaderMetadata} />
        <Tabs<TPrincipalDrawerTab>
          analytics={{ context: "family-page" }}
          onValueChange={changeTab}
          value={activeTab}
          panelClassName="pt-8"
          tabs={[
            {
              id: "about",
              label: (
                <>
                  <LucideFileText size={20} className="text-elem-icon!" /> About
                </>
              ),
              panel: <BlocksLayout blockDefinitions={blockDefinitions} blocksToRender={blocksToRender} />,
            },
            {
              id: "search",
              count: noOfResults > 0 ? noOfResults : undefined,
              label: (
                <>
                  <LucideSearch size={20} className="text-elem-icon!" />
                  Search in documents
                </>
              ),
              panel: (
                <FiveColumns>
                  <main className="pb-8 col-start-1 -col-end-1 cols-4:col-start-3 cols-4:col-end-10">
                    <PassageSearch
                      changeTab={changeTab}
                      documents={family.children}
                      taxonomy={concepts}
                      principalId={family.id}
                      documentsLabel={`Documents in this ${firstCase(getCategoryText("familySingular"))}`}
                      subject="these documents"
                      onSearch={setNumberOfResults}
                    />
                  </main>
                </FiveColumns>
              ),
            },
          ]}
          tabsContainer={(tabsList) => (
            <FiveColumns>
              <div className="col-start-1 -col-end-1 cols-4:col-start-3">{tabsList}</div>
            </FiveColumns>
          )}
        />
        <Head>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(getLitigationCaseJSONLD(family)),
            }}
          />
        </Head>
      </Layout>
    </FeaturesContext.Provider>
  );
};
