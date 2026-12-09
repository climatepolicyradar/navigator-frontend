import { environmentManager, useQuery } from "@tanstack/react-query";
import { useContext } from "react";

import { fetchSearchDocuments } from "@/api/search";
import { dayInMilliseconds } from "@/constants/dayInMilleseconds";
import { useEnvConfig } from "@/context/EnvConfig";
import { FeaturesContext } from "@/context/FeaturesContext";
import { ThemeContext } from "@/context/ThemeContext";
import { ISearchDocument, TLatestItem } from "@/types";

// Not a user-facing sort option, so it's not in `SORT_VALUES`.
const LATEST_ADDED_ORDER_BY = "attributes.created_at desc";

export const toLatestItems = (documents: ISearchDocument[]): TLatestItem[] =>
  documents.map((document) => ({
    title: document.title,
    slug: document.slug,
    date: document.created_at ?? "",
    url: `/document/${document.slug}`,
  }));

/**
 * The most recently added principal documents from `search-api`, newest first.
 *
 * Sorted on when the document was added to the database (`attributes.created_at`),
 * not its published date.
 */
export default function useGetLatest(limit: number) {
  const { themeConfig } = useContext(ThemeContext);
  const features = useContext(FeaturesContext);
  const { API_URL } = useEnvConfig();

  return useQuery({
    queryKey: ["latest", limit, themeConfig.searchCategories, API_URL, features],
    queryFn: async ({ signal }) => {
      const response = await fetchSearchDocuments({
        apiUrl: API_URL,
        themeConfig,
        features,
        orderBy: LATEST_ADDED_ORDER_BY,
        page_size: String(limit),
        signal,
      });
      return toLatestItems(response.results);
    },
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    gcTime: environmentManager.isServer() ? Infinity : dayInMilliseconds,
  });
}
