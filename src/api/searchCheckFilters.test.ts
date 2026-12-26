import cccConfig from "@/ccc/config";
import cclwConfig from "@/cclw/config";
import cprConfig from "@/cpr/config";
import mcfConfig from "@/mcf/config";
import { TSearchQueryGroup, TThemeConfig } from "@/types";

import { configureDocumentsFilters } from "./search";
import searchCheckFilters from "../../infra/observability/search_filters.json";

const THEME_CONFIGS: Record<keyof typeof searchCheckFilters, TThemeConfig> = {
  ccc: cccConfig,
  cclw: cclwConfig,
  cpr: cprConfig,
  mcf: mcfConfig,
};

// The published date bounds move every day, so the checks leave them out.
const withoutDateBounds = ({
  op,
  filters,
}: TSearchQueryGroup): TSearchQueryGroup => ({
  op,
  filters: filters.filter(
    (filter) => !JSON.stringify(filter).includes("published_date"),
  ),
});

/**
 * The Grafana search checks (infra/observability/synthetics.py) query the search API with
 * each app's own filters. On failure, copy the received filters into search_filters.json.
 */
describe("synthetic search check filters", () => {
  it.each(Object.entries(THEME_CONFIGS))(
    "match the filters %s applies to every search",
    (theme, config) => {
      const filters = configureDocumentsFilters(
        undefined,
        config,
        config.features,
      );

      expect(withoutDateBounds(filters)).toEqual(
        searchCheckFilters[theme as keyof typeof searchCheckFilters],
      );
    },
  );
});
