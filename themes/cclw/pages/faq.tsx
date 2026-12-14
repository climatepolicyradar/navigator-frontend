import { useQuery } from "@tanstack/react-query";
import { useContext } from "react";

import { fetchSearchPrincipalDocuments } from "@/api/search";
import { APP_FAQS } from "@/cclw/constants/faqs";
import FaqSection from "@/components/FaqSection";
import { BreadCrumbs } from "@/components/breadcrumbs/Breadcrumbs";
import Layout from "@/components/layouts/Main";
import { SingleCol } from "@/components/panels/SingleCol";
import { SiteWidth } from "@/components/panels/SiteWidth";
import { Heading } from "@/components/typography/Heading";
import { PLATFORM_FAQS, TOPICS_FAQS } from "@/constants/faqs";
import { useEnvConfig } from "@/context/EnvConfig";
import { FeaturesContext } from "@/context/FeaturesContext";
import { ThemeContext } from "@/context/ThemeContext";

const FAQ: React.FC = () => {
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
    <Layout
      title="FAQ"
      description="Find quick tips for how you can use this resource to explore national-level climate change laws and policies from across the world."
      theme="cclw"
    >
      <BreadCrumbs label={"Frequently asked questions"} />
      <section>
        <SiteWidth>
          <SingleCol>
            <div className="text-content mb-12">
              <Heading level={1} extraClasses="my-5">
                How to use this resource
              </Heading>
              <p>You can use this resource to:</p>
              <ul>
                <li>
                  Search the full text of {principalsCount ? principalsCount.toLocaleString() : "over 9000"} laws, policies and UNFCCC submissions
                  from every country.
                </li>
                <li>See exact matches and related phrases highlighted in the text.</li>
                <li>Find documents from all languages translated to English to increase accessibility.</li>
              </ul>
            </div>
          </SingleCol>

          <FaqSection title="FAQs" faqs={APP_FAQS} sectionId="faqs" />
          <FaqSection title="Platform FAQs" faqs={PLATFORM_FAQS} sectionId="platform-faqs" />
          <FaqSection title="Topics FAQs" faqs={TOPICS_FAQS} sectionId="topics-faqs" />
        </SiteWidth>
      </section>
    </Layout>
  );
};

export default FAQ;
