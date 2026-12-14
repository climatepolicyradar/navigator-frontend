import React from "react";

import { Articles } from "@/cclw/components/Articles";
import { BrazilImplementingNDCBanner } from "@/cclw/components/BrazilImplementingNDCBanner";
import { FeatureDiscover } from "@/cclw/components/FeatureDiscover";
import { FeatureSearch } from "@/cclw/components/FeatureSearch";
import Footer from "@/cclw/components/Footer";
import Header from "@/cclw/components/Header";
import { HelpUs } from "@/cclw/components/HelpUs";
import { Hero } from "@/cclw/components/Hero";
import { Partners } from "@/cclw/components/Partners";
import { PoweredBy } from "@/cclw/components/PoweredBy";
import Layout from "@/components/layouts/LandingPage";
import { WorldMapWrapper as WorldMap } from "@/components/map/WorldMapWrapper";
import { SiteWidth } from "@/components/panels/SiteWidth";
import { Heading } from "@/components/typography/Heading";
import { TTheme } from "@/types";

interface IProps {
  exactMatch: boolean;
  handleSearchChange: (type: string, value: any) => void;
  handleSearchInput: (term: string, filter?: string, filterValue?: string) => void;
  princialsCount: number;
  searchInput: string;
  theme: TTheme;
}

const LandingPage = ({ handleSearchInput, princialsCount, searchInput, theme }: IProps) => {
  return (
    <Layout theme={theme} metadataKey="homepage">
      <main id="main" className="flex flex-col flex-1">
        <div className="bg-cclw-dark">
          <BrazilImplementingNDCBanner />
          <Header />
          <Hero handleSearchInput={handleSearchInput} princialsCount={princialsCount} searchInput={searchInput} />
        </div>
        <SiteWidth extraClasses="my-12" data-cy="powered-by">
          <PoweredBy />
        </SiteWidth>
        <WorldMap title="Search the globe" />
        <SiteWidth extraClasses="my-12" data-cy="featured-content">
          <Heading level={2} extraClasses="text-center text-3xl xl:text-4xl">
            Featured content
          </Heading>
          <Articles />
        </SiteWidth>
        <div data-cy="homepage-feature-1">
          <FeatureDiscover />
        </div>
        <div data-cy="homepage-feature-2">
          <FeatureSearch />
        </div>
        <div data-cy="homepage-help-us">
          <HelpUs />
        </div>
        <SiteWidth extraClasses="my-12" data-cy="partners">
          <Heading level={2} extraClasses="text-center text-3xl xl:text-4xl">
            Our partners
          </Heading>
          <Partners />
        </SiteWidth>
        <Footer />
      </main>
    </Layout>
  );
};

export default LandingPage;
