import { Files, Languages, SquareArrowOutUpRight, TextSearch } from "lucide-react";

import { PageLink } from "@/components/atoms/pageLink/PageLink";
import { ID_SEPARATOR } from "@/constants/chars";
import { QUERY_PARAMS } from "@/constants/queryParams";
import { TLabelCategoryValue } from "@/types";
import { deflateFilters } from "@/utils/filters/deflate";

const categoryToSearchParams = (category: TLabelCategoryValue) => ({
  [QUERY_PARAMS.filters]: deflateFilters({
    op: "and",
    filters: [{ field: "labels.value.id", op: "contains", value: ["category", category].join(ID_SEPARATOR) }],
  }),
});

type TFamilyTotals = {
  laws: number;
  policies: number;
  unfccc: number;
  reports: number;
};

export const INSTRUCTIONS = (familyTotals: TFamilyTotals) => [
  {
    content: (
      <ul>
        <li>
          <PageLink
            href="/search"
            query={categoryToSearchParams("Law")}
            className="text-white flex items-start gap-1 hover:text-white hover:underline"
          >
            <b>{familyTotals?.laws.toLocaleString() || "1600+"}</b> laws{" "}
            <span className="self-center">
              <SquareArrowOutUpRight width={12} height={12} />
            </span>
          </PageLink>
        </li>
        <li>
          <PageLink
            href="/search"
            query={categoryToSearchParams("Policy")}
            className="text-white flex items-start gap-1 hover:text-white hover:underline"
          >
            <b>{familyTotals?.policies.toLocaleString() || "5000+"}</b> policies{" "}
            <span className="self-center">
              <SquareArrowOutUpRight width={12} height={12} />
            </span>
          </PageLink>
        </li>
        <li>
          <PageLink
            href="/search"
            query={categoryToSearchParams("UN submission")}
            className="text-white flex items-start gap-1 hover:text-white hover:underline"
          >
            <b>{familyTotals?.unfccc.toLocaleString() || "2400+"}</b> UN submissions{" "}
            <span className="self-center">
              <SquareArrowOutUpRight width={12} height={12} />
            </span>
          </PageLink>
        </li>
      </ul>
    ),
    icon: <Files width={24} height={24} />,
    cy: "feature-documents",
  },
  {
    content: <p>See exact matches and related phrases highlighted in the text</p>,
    icon: <TextSearch width={24} height={24} />,
    cy: "feature-highlights",
  },
  {
    content: <p>Access English translations of document passages</p>,
    icon: <Languages width={24} height={24} />,
    cy: "feature-translations",
  },
];
