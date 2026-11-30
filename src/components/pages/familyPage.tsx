import { LucideFileText, LucideSearch } from "lucide-react";
import Head from "next/head";
import { useCallback, useContext, useEffect, useState } from "react";

import { TGraphDocument } from "@/api/documentGraph";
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
import { useFamilyPageHeaderData } from "@/hooks/useFamilyPageHeaderData";
import { useText } from "@/hooks/useText";
import { IFamilyDocumentTopics, TFamilyPageBlock, TPrincipalDrawerTab, TTheme, TFeatures } from "@/types";
import { getFamilyBlocks } from "@/utils/blocks/getFamilyBlocks";
import { TLegalConcepts } from "@/utils/buildConceptHierarchy";
import { category, documentTypeLabel, familyMetadata, geographies } from "@/utils/documentGraph";
import { getFamilyMetadata } from "@/utils/family-metadata/getFamilyMetadata";
import { getFamilyMetaDescription } from "@/utils/getFamilyMetaDescription";
import { getLitigationCaseJSONLD } from "@/utils/json-ld/getLitigationCaseJSONLD";
import { pluralise } from "@/utils/pluralise";
import { getPersistedPrincipalDrawerTab, persistPrincipalDrawerTab } from "@/utils/principal/principalTabs";
import { firstCase } from "@/utils/text/firstCase";
import { familyTopicsHasTopics } from "@/utils/topics/familyTopicsHasTopics";

interface IProps {
  canonicalUrl: string;
  errors: string[];
  family: TGraphDocument;
  familyTopics: IFamilyDocumentTopics | null;
  features: TFeatures;
  legalConcepts: TLegalConcepts;
  theme: TTheme;
}

export const FamilyPage = ({ canonicalUrl, errors, family, familyTopics, features, legalConcepts, theme }: IProps) => {
  const collections = family.parents ?? [];
  const { themeConfig } = useContext(ThemeContext);
  const [activeTab, setActiveTab] = useState<TPrincipalDrawerTab>("about");
  const [noOfResults, setNumberOfResults] = useState<number>(0);
  const { getCategoryTextLookup } = useText();
  const getCategoryText = getCategoryTextLookup(category(family));

  // The cookie can only be read on the client, so restore the persisted tab after mount.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiveTab(getPersistedPrincipalDrawerTab());
  }, []);

  const changeTab = (tab: TPrincipalDrawerTab) => {
    setActiveTab(tab);
    persistPrincipalDrawerTab(tab);
  };

  const { pageHeaderMetadata, breadcrumbGeography, breadcrumbParentGeography } = useFamilyPageHeaderData(family);

  /* Blocks */

  const blocksToRender = getFamilyBlocks(themeConfig.pageBlocks.family, features);
  const blockDefinitions: TBlockDefinitions<TFamilyPageBlock> = {
    collections: {
      render: () => <CollectionsBlock key="collections" collections={collections} family={family} />,
      sideBarItem: { display: pluralise(collections.length, ["Collection", "Collections"]) },
    },
    debug: {
      render: () => (
        <Section key="debug" block="debug" title="Debug">
          <div className="col-start-1 -col-end-1 flex flex-col gap-2">
            <Debug data={errors.map((error) => JSON.parse(error))} title="Transformation errors" />
            <Debug data={family} title="Family" />
            <Debug data={collections} title="Collections" />
          </div>
        </Section>
      ),
    },
    documents: {
      render: useCallback(
        () => <DocumentsBlock key="documents" family={family} familyTopics={familyTopics} getCategoryText={getCategoryText} />,
        [family, familyTopics, getCategoryText]
      ),
    },
    metadata: {
      render: useCallback(() => {
        const metadata = getFamilyMetadata(family, familyTopics, legalConcepts);
        if (metadata.length === 0) return null;

        return <MetadataBlock key="metadata" block="metadata" title={`About this ${getCategoryText("familySingular")}`} metadata={metadata} />;
      }, [family, familyTopics, getCategoryText, legalConcepts]),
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
        if (!familyTopicsHasTopics(familyTopics)) return null;
        return <TopicsBlock key="topics" family={family} familyTopics={familyTopics} getCategoryText={getCategoryText} />;
      }, [family, familyTopics, getCategoryText]),
    },
  };

  /* Render */
  return (
    <FeaturesContext.Provider value={features}>
      <Layout
        title={family.title}
        description={getFamilyMetaDescription(
          familyMetadata(family).core_object?.[0] ?? family.description,
          geographies(family)
            .map((geo) => geo.value)
            .join(", "),
          documentTypeLabel(family)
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
                      documents={family.children ?? []}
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
              __html: JSON.stringify(getLitigationCaseJSONLD(family, legalConcepts)),
            }}
          />
        </Head>
      </Layout>
    </FeaturesContext.Provider>
  );
};
