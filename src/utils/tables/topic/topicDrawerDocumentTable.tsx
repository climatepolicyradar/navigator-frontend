import { PageLink } from "@/components/atoms/pageLink/PageLink";
import { DEFAULT_DOCUMENT_TITLE } from "@/constants/document";
import { QUERY_PARAMS } from "@/constants/queryParams";
import { TNestedSearchLabel, TPrincipal, TTableColumn, TTableRow } from "@/types";
import { deflateFilters } from "@/utils/filters/deflate";
import { category, documentType, mentions } from "@/utils/labels";
import { filterPathsToQueryGroup } from "@/utils/search/filterPathsToQueryGroup";
import { firstCase } from "@/utils/text/firstCase";
import { formatDateShort } from "@/utils/timedate";

export type TDocumentMentionsTableColumnId = "document" | "mentions";

export const TOPIC_DRAWER_DOCUMENTS_TABLE_COLUMNS: TTableColumn<TDocumentMentionsTableColumnId>[] = [
  { id: "document", fraction: 3 },
  { id: "mentions" },
];

const getTopicQuery = (topic: TNestedSearchLabel): Record<string, string> => {
  const filters = filterPathsToQueryGroup([[{ id: topic.id, type: topic.type, value: topic.value }]], null, "and");

  return { [QUERY_PARAMS.filters]: deflateFilters(filters) };
};

export const getTopicDrawerDocumentTableRows = (family: TPrincipal, topic: TNestedSearchLabel): TTableRow<TDocumentMentionsTableColumnId>[] => {
  const topicQuery = getTopicQuery(topic);

  return family.children.reduce((rows, document) => {
    const documentMentions = mentions(document, topic.id);
    if (!documentMentions) return rows;

    const event = document.events[0];
    const contextLines =
      category(family) === "Litigation" && event?.timestamp
        ? [formatDateShort(new Date(event.timestamp)), firstCase(documentType(document) ?? event.value)]
        : [];

    return [
      ...rows,
      {
        id: document.id,
        cells: {
          document: {
            label: (
              <div className="flex flex-col items-start gap-2">
                <PageLink href={"/documents/" + document.slug} query={topicQuery} className="block text-inky-blue font-medium hover:underline shrink">
                  {document.title || DEFAULT_DOCUMENT_TITLE}
                </PageLink>
                {contextLines.length > 0 && (
                  <div className="flex flex-col gap-1 text-sm text-text-tertiary leading-4">
                    {contextLines.map((line, lineIndex) => (
                      <span key={lineIndex} className="block">
                        {line}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ),
            value: "",
          },
          mentions: {
            label: "~" + documentMentions,
            value: documentMentions,
          },
        },
      },
    ];
  }, []);
};
