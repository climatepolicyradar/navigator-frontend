import { get, searchApiError } from "@/api/http-common";
import { TNestedSearchLabel, TSearchQueryGroup } from "@/types";
import { filterParams } from "@/utils/filters/deflate";

type TTaxonomyResponse = {
  data: TNestedSearchLabel[];
};

export interface ITaxonomyParams {
  patterns: string[];
  filters?: TSearchQueryGroup;
}

export async function loadTaxonomy(apiUrl: string, { patterns, filters }: ITaxonomyParams): Promise<TNestedSearchLabel[]> {
  const response = await get<TTaxonomyResponse>({
    apiUrl,
    path: "/search/labels:taxonomy",
    searchParams: { ...filterParams(filters), include: patterns },
  });
  if (!response) {
    throw searchApiError(404);
  }
  return response.data;
}
