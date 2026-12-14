import Image from "next/image";

import { FeatureDiscover } from "@/ccc/components/FeatureDiscover";
import { Footer } from "@/ccc/components/Footer";
import { Header } from "@/ccc/components/Header";
import { Hero } from "@/ccc/components/Hero";
import { HomepageFaqs } from "@/ccc/components/HomepageFaqs";
import { PoweredBy } from "@/ccc/components/PoweredBy";
import Layout from "@/components/layouts/LandingPage";
import { WorldMapWrapper as WorldMap } from "@/components/map/WorldMapWrapper";
import { FullWidth } from "@/components/panels/FullWidth";
import { SiteWidth } from "@/components/panels/SiteWidth";
import { TTheme } from "@/types";

export const INCLUDE_CATEGORY_COUNTS = false;

interface IProps {
  exactMatch: boolean;
  handleSearchChange: (type: string, value: unknown) => void;
  handleSearchInput: (term: string, filter?: string, filterValue?: string) => void;
  searchInput: string;
  theme: TTheme;
}

export const Homepage = ({ handleSearchInput, searchInput, theme, exactMatch }: IProps) => {
  return (
    <Layout theme={theme} metadataKey="homepage">
      <Header />
      <main id="main" className="lg:h-[max(100vh,800px)]">
        <SiteWidth extraClasses="md:flex justify-between p-10 pt-0 pb-14 h-full md:gap-10 lg:gap-16 md:h-[calc(100%-220px)] lg:h-[calc(100%-280px)] xl:h-[calc(100%-344px)]">
          <Hero handleSearchInput={handleSearchInput} searchInput={searchInput} exactMatch={exactMatch} />
        </SiteWidth>
        <FullWidth extraClasses="hidden md:block relative md:h-[220px] lg:h-[280px] xl:h-[344px]">
          <Image src="/images/ccc/water_ice_reflection.jpg" alt="Water reflection in ice" fill className="w-full object-cover" priority />
        </FullWidth>
      </main>
      <WorldMap className="my-6" title="Search the globe" />
      <FeatureDiscover />
      <HomepageFaqs />
      <PoweredBy />
      <Footer />
    </Layout>
  );
};
