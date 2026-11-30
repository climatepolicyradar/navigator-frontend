import { TGraphDocument } from "@/api/documentGraph";
import { PageLink } from "@/components/atoms/pageLink/PageLink";
import { Geographies } from "@/components/molecules/geographies/Geographies";
import { TCategoryDictionaryKey } from "@/constants/text";
import { getSumUSD } from "@/helpers/getSumUSD";
import { IMetadata } from "@/types";
import { scrollToBlock } from "@/utils/blocks/scrollToBlock";
import { category, documentTypeLabel, familyMetadata, geographies } from "@/utils/documentGraph";
import { joinNodes } from "@/utils/reactNode";
import { getYear } from "@/utils/timedate";

type TProps = {
  family: TGraphDocument;
  getCategoryText: (textKey: TCategoryDictionaryKey) => string;
};

export const getFamilyHeader = ({ family, getCategoryText }: TProps): IMetadata[] => {
  const year = getYear(family.published_date);
  const isLitigation = category(family) === "Litigation";
  const isMCF = category(family) === "Multilateral Climate Fund project";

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
      value: documentTypeLabel(family),
    },
  ];

  if ((family.parents ?? []).length) {
    pageHeaderMetadata.push({
      label: "Part of",
      value: isLitigation
        ? joinNodes(
            (family.parents ?? []).map((collection) => (
              <PageLink key={collection.id} keepQuery href={`/collections/${collection.slug}`} className="hover:underline">
                {collection.title}
              </PageLink>
            )),
            ", "
          )
        : joinNodes(
            (family.parents ?? []).map((collection) => (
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

  if (isMCF) {
    if (familyMetadata(family)?.project_value_fund_spend && familyMetadata(family).project_value_fund_spend[0] !== "0") {
      pageHeaderMetadata.push({
        label: "Fund Spend",
        value: getSumUSD(familyMetadata(family).project_value_fund_spend),
      });
    }
    if (familyMetadata(family)?.project_value_co_financing && familyMetadata(family).project_value_co_financing[0] !== "0") {
      pageHeaderMetadata.push({
        label: "Co-Financing",
        value: getSumUSD(familyMetadata(family).project_value_co_financing),
      });
    }
  }

  return pageHeaderMetadata;
};
