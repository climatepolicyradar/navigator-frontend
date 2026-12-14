import { useQuery } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import { useContext } from "react";

import { fetchSearchPrincipalDocuments } from "@/api/search";
import { SiteWidth } from "@/components/panels/SiteWidth";
import { Heading } from "@/components/typography/Heading";
import { useEnvConfig } from "@/context/EnvConfig";
import { FeaturesContext } from "@/context/FeaturesContext";
import { ThemeContext } from "@/context/ThemeContext";

import LandingSearchForm from "./LandingSearchForm";
import { LogoLarge } from "./LogoLarge";

const Instructions = dynamic(() => import("./Instructions"), {
  loading: () => <p>Loading document stats...</p>,
  ssr: false,
});

interface IProps {
  handleSearchInput: (term: string, filter?: string, filterValue?: string) => void;
  searchInput: string;
}

export const Hero = ({ handleSearchInput, searchInput }: IProps) => {
  const { themeConfig } = useContext(ThemeContext);
  const features = useContext(FeaturesContext);
  const { API_URL } = useEnvConfig();

  const { data: principalsCount } = useQuery({
    queryKey: ["principalsCount", themeConfig.searchCategories, API_URL, features],
    queryFn: async ({ signal }) => {
      const response = await fetchSearchPrincipalDocuments({
        apiUrl: API_URL,
        themeConfig,
        features,
        page_size: "1",
        signal,
      });
      return response.total_size;
    },
    refetchOnWindowFocus: false,
  });

  return (
    <div className="pb-6 text-white pt-7 sm:pt-12 md:pt-20 lg:pt-[100px] xl:pt-[140px]">
      <SiteWidth>
        <div className="flex flex-col items-center justify-center mb-6">
          <LogoLarge />
          <Heading level={1} extraClasses="sr-only">
            Climate Change Laws of the World
          </Heading>
        </div>
        <div className="mx-auto text-center">
          <p className="font-medium tracking-slight text-lg lg:text-3xl" data-cy="intro-message">
            Search {principalsCount ? principalsCount.toLocaleString() : "over 9000"} climate laws, policies and UNFCCC submissions
          </p>
        </div>
        <div className="max-w-3xl mx-auto mt-6">
          <LandingSearchForm handleSearchInput={handleSearchInput} placeholder="Search the full text of any document" input={searchInput} />
        </div>
        <div className="mt-12 sm:mt-[88px] md:mt-[188px] lg:mt-52 xl:mt-[248px]">
          <Instructions />
        </div>
      </SiteWidth>
    </div>
  );
};
