// Passage search against the v2 API. Mirrors the conventions in `./search.ts`:
// native fetch, the API gateway base URL passed in by the caller, and throwing
// on a non-2xx so react-query can surface the error.

import { get, searchApiError } from "@/api/http-common";
import { SORT_PARAMS_LOOKUP } from "@/constants/sort";
import { ISearchPassagesParams, ISearchPassagesResponse, TPassagesScope } from "@/types";
import { filterParams } from "@/utils/filters/deflate";

// set to match SEARCH_DOCUMENTS_MIN_SHOULD_MATCH currently
// but left as a separate const so it can diverge in future
const SEARCH_PASSAGES_MIN_SHOULD_MATCH = 0.7;

const scopeDocumentIds = (scope: TPassagesScope): string[] => {
  switch (scope.kind) {
    case "documents":
      return scope.documentIds;
    case "principal":
      return [scope.principalId];
  }
};

export const fetchSearchPassages = async ({
  apiUrl,
  query,
  scope,
  filters,
  pageSize,
  pageToken,
  signal,
  sort,
}: ISearchPassagesParams): Promise<ISearchPassagesResponse> => {
  const response = await get<ISearchPassagesResponse>({
    apiUrl,
    path: "/search/passages:within",
    signal,
    searchParams: {
      ...filterParams(filters),
      bolding: "true",
      query: query || undefined,
      msm: query ? String(SEARCH_PASSAGES_MIN_SHOULD_MATCH) : undefined,
      document_id: scopeDocumentIds(scope),
      page_size: pageSize === undefined ? undefined : String(pageSize),
      page_token: pageToken === undefined ? undefined : String(pageToken),
      order_by: SORT_PARAMS_LOOKUP[sort ?? "relevance"],
    },
  });
  if (!response) {
    throw searchApiError(404);
  }
  return response;
};
