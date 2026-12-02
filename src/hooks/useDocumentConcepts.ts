import { useTaxonomy } from "@/hooks/useTaxonomy";
import { TSearchQueryGroup } from "@/types";

const DOCUMENT_IDS_SEPARATOR = "|";

const documentIdsFilter = (documentIdsKey: string): TSearchQueryGroup => ({
  op: "and",
  filters: [
    {
      op: "or",
      filters: documentIdsKey
        .split(DOCUMENT_IDS_SEPARATOR)
        .filter(Boolean)
        .map((id) => ({ field: "id", op: "contains" as const, value: id })),
    },
  ],
});

export const useDocumentConcepts = (documentIds: string[]) => {
  const documentIdsKey = documentIds.join(DOCUMENT_IDS_SEPARATOR);
  const { labels, loaded } = useTaxonomy(
    { patterns: ["**/concept::*"], filters: documentIdsFilter(documentIdsKey) },
    { enabled: documentIdsKey.length > 0 }
  );
  return { labels, loaded: !documentIdsKey || loaded };
};
