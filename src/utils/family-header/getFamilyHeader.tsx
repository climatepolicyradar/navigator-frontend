import { getDocumentTypeLabel } from "@/bff/methods/getDocumentTypeLabel";
import { PageLink } from "@/components/atoms/pageLink/PageLink";
import { Geographies } from "@/components/molecules/geographies/Geographies";
import { TCategoryDictionaryKey } from "@/constants/text";
import { getSumUSD } from "@/helpers/getSumUSD";
import { IMetadata, isProject, TPrincipal } from "@/types";
import { scrollToBlock } from "@/utils/blocks/scrollToBlock";
import { category, geographies } from "@/utils/labels";
import { joinNodes } from "@/utils/reactNode";
import { getYear } from "@/utils/timedate";

type TProps = {
  family: TPrincipal;
  getCategoryText: (textKey: TCategoryDictionaryKey) => string;
};

export const getFamilyHeader = ({ family, getCategoryText }: TProps): IMetadata[] => {
  const year = getYear(family.published_date);
  const isLitigation = category(family) === "Litigation";
  const project = category(family) === "Multilateral Climate Fund project" && isProject(family) ? family.attributes : null;

  const geographiesNode = (
    <Geographies geographyLabels={geographies(family)} limit={3} limitOnClick={scrollToBlock("metadata")} limitSuffix={["other", "others"]} />
  );

  const pageHeaderMetadata: IMetadata[] = [
    {
      label: "Geography",
      value: geographiesNode,
    },
    { label: `${getCategoryText("familyDate")}`, value: year ?? "" },
    {
      label: getCategoryText("familyType"),
      value: getDocumentTypeLabel(family.labels),
    },
  ];

  if (family.parents.length) {
    pageHeaderMetadata.push({
      label: "Part of",
      value: isLitigation
        ? joinNodes(
            family.parents.map((collection) => (
              <PageLink key={collection.id} keepQuery href={`/collections/${collection.slug}`} className="hover:underline">
                {collection.title}
              </PageLink>
            )),
            ", "
          )
        : joinNodes(
            family.parents.map((collection) => (
              <button
                key={collection.id}
                role="button"
                className="underline underline-offset-4 decoration-[#d1d5db] hover:decoration-[#6b7280]"
                onClick={scrollToBlock("collections")}
              >
                {collection.title}
              </button>
            )),
            ", "
          ),
    });
  }

  if (project?.fund_spend_usd) {
    pageHeaderMetadata.push({ label: "Fund Spend", value: getSumUSD([String(project.fund_spend_usd)]) });
  }
  if (project?.co_financing_usd) {
    pageHeaderMetadata.push({ label: "Co-Financing", value: getSumUSD([String(project.co_financing_usd)]) });
  }

  return pageHeaderMetadata;
};
