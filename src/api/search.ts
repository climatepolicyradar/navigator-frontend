import { get, searchApiError } from "@/api/http-common";
import { ID_SEPARATOR } from "@/constants/chars";
import { DEFAULT_FEATURES } from "@/constants/features";
import { SORT_PARAMS_LOOKUP } from "@/constants/sort";
import themeConfig from "@/themes/config";
import { ISearchDocumentsResponse, TFeatures, TSearchQueryGroup, TSearchQueryRule, TSortValue, TThemeConfig } from "@/types";
import { filterParams } from "@/utils/filters/deflate";

export const getSearchApiStatus = (error: unknown): number | undefined => {
  return error instanceof Error ? (error as Error & { status?: number }).status : undefined;
};

interface ISearchDocumentsParams {
  /** API gateway base URL, from `useEnvConfig().API_URL` at the call site. */
  apiUrl: string;
  query?: string;
  filters?: TSearchQueryGroup;
  page_size?: string;
  page_token?: string;
  sort?: TSortValue;
  /** An `order_by` clause to use in place of `sort`, for orderings not offered to users as a sort option. */
  orderBy?: string;
  themeConfig?: TThemeConfig;
  features: TFeatures;
  signal?: AbortSignal;
}

// Fraction of query terms a document must match, so extra words narrow the results
export const SEARCH_DOCUMENTS_MIN_SHOULD_MATCH = 0.7;

const DATE_RANGE_MIN_YEAR = 1900;

const hasPublishedDateRule = (group: TSearchQueryGroup | null | undefined): boolean => {
  if (!group) return false;
  return group.filters.some((filter) => {
    if ("field" in filter) return filter.field === "attributes.published_date";
    return hasPublishedDateRule(filter);
  });
};

const endOfDay = (): string => {
  const date = new Date();
  date.setUTCHours(23, 59, 59, 999);
  return date.toISOString();
};

/**
 * Add default filters exclusive of search parameters to ensure they are always applied.
 *
 * The theme config is the running app's own, so a caller cannot scope a request to a
 * theme this deployment does not serve. `config` overrides it for tests only.
 */
export function configureDocumentsFilters(
  filters?: TSearchQueryGroup,
  config: TThemeConfig = themeConfig,
  features: TFeatures = DEFAULT_FEATURES
): TSearchQueryGroup {
  const { searchCategories = [], searchExcludeLabels = [] } = config;
  const publishedDateBoundsFilter: TSearchQueryGroup = {
    op: "and",
    filters: [
      {
        field: "attributes.published_date",
        key: "published_date",
        op: "gte",
        value: `${DATE_RANGE_MIN_YEAR}-01-01T00:00:00.000Z`,
      },
      {
        field: "attributes.published_date",
        key: "published_date",
        op: "lte",
        value: endOfDay(),
      },
    ],
  };
  const categoriesFilter: TSearchQueryGroup = {
    op: "or",
    filters: searchCategories.map((categoryValue) => ({
      op: "contains",
      field: "labels.value.id",
      value: ["category", categoryValue].join(ID_SEPARATOR),
    })),
  };

  const filtersWithConditionals: (TSearchQueryGroup | TSearchQueryRule)[] = [];

  if (!hasPublishedDateRule(filters)) {
    filtersWithConditionals.push(publishedDateBoundsFilter);
  }
  if (searchCategories.length > 0) {
    filtersWithConditionals.push(categoriesFilter);
  }
  if (!features.subdivisions) {
    filtersWithConditionals.push({
      op: "not_contains",
      field: "labels.value.type",
      value: "subdivision",
    });
  }
  searchExcludeLabels.forEach(({ id: labelId }) => {
    filtersWithConditionals.push({
      op: "not_contains",
      field: "labels.value.id",
      value: labelId,
    });
  });
  if (filters) {
    filtersWithConditionals.push(filters);
  }

  return {
    op: "and",
    filters: filtersWithConditionals,
  };
}

export const fetchSearchDocuments = async (params: ISearchDocumentsParams): Promise<ISearchDocumentsResponse> => {
  const response = await get<ISearchDocumentsResponse>({
    apiUrl: params.apiUrl,
    path: "/search/documents",
    signal: params.signal,
    searchParams: {
      ...filterParams(configureDocumentsFilters(params.filters, params.themeConfig, params.features)),
      bolding: "true",
      query: params.query || undefined,
      msm: params.query ? String(SEARCH_DOCUMENTS_MIN_SHOULD_MATCH) : undefined,
      page_size: params.page_size,
      page_token: params.page_token,
      order_by: params.orderBy ?? SORT_PARAMS_LOOKUP[params.sort ?? "relevance"],
    },
  });
  if (!response) {
    throw searchApiError(404);
  }
  return response;
};

export const PRINCIPAL_DOCUMENTS_FILTER: TSearchQueryRule = {
  field: "labels.value.id",
  op: "contains",
  value: "status::Principal",
};

export const fetchSearchPrincipalDocuments = (params: ISearchDocumentsParams): Promise<ISearchDocumentsResponse> => {
  const filters: (TSearchQueryGroup | TSearchQueryRule)[] = [PRINCIPAL_DOCUMENTS_FILTER];
  if (params.filters) filters.push(params.filters);

  return fetchSearchDocuments({
    ...params,
    filters: {
      op: "and",
      filters,
    },
  });
};

export type TSitemapDocument = {
  slug: string;
  last_updated_date: string | null;
};

interface ISitemapDocumentsParams {
  /** API gateway base URL, from `useEnvConfig().API_URL` at the call site. */
  apiUrl: string;
  themeConfig?: TThemeConfig;
  features: TFeatures;
  signal?: AbortSignal;
}

interface ISitemapDocumentsResponse {
  data: TSitemapDocument[];
}

/**
 * Every principal document this app can serve, as a slug and a last-updated date.
 *
 * Unpaginated: the endpoint answers from attributes with an unranked query, so one
 * call replaces the paging that made the old sitemap too slow to build (@see FUS-913).
 *
 * The app-level filters are the ones `fetchSearchDocuments` applies, so the sitemap
 * lists the documents a search on this app would find - and nothing it would 404 on.
 */
export const fetchSitemapDocuments = async (params: ISitemapDocumentsParams): Promise<TSitemapDocument[]> => {
  const response = await get<ISitemapDocumentsResponse>({
    apiUrl: params.apiUrl,
    path: "/search/documents:sitemap",
    signal: params.signal,
    searchParams: filterParams(configureDocumentsFilters({ op: "and", filters: [PRINCIPAL_DOCUMENTS_FILTER] }, params.themeConfig, params.features)),
  });
  if (!response) {
    throw searchApiError(404);
  }
  return response.data;
};

export type TTaxonomyNode = {
  id: string;
  type: string;
  value: string;
  alternative_labels: string[];
  count: number;
  children: TTaxonomyNode[];
};

interface ILabelsTaxonomyParams {
  /** API gateway base URL, from `useEnvConfig().API_URL` at the call site. */
  apiUrl: string;
  /** Glob patterns over label paths, `/` between levels, `**` for any number of levels. */
  include: string[];
  themeConfig?: TThemeConfig;
  features: TFeatures;
  signal?: AbortSignal;
}

interface ILabelsTaxonomyResponse {
  data: TTaxonomyNode[];
}

/**
 * The label trees matching `include`, counted over the documents this app serves.
 *
 * Ancestors of a match come back with it. A label the app has no documents for comes
 * back with `count: 0` rather than being left out, so callers that only want labels
 * with data check the count themselves.
 */
export const fetchLabelsTaxonomy = async (params: ILabelsTaxonomyParams): Promise<TTaxonomyNode[]> => {
  const response = await get<ILabelsTaxonomyResponse>({
    apiUrl: params.apiUrl,
    path: "/search/labels:taxonomy",
    signal: params.signal,
    searchParams: {
      ...filterParams(configureDocumentsFilters(undefined, params.themeConfig, params.features)),
      include: params.include,
    },
  });
  if (!response) {
    throw searchApiError(404);
  }
  return response.data;
};
