import { TGraphDocument } from "@/api/documentGraph";
import { PageLink } from "@/components/atoms/pageLink/PageLink";
import { ID_SEPARATOR } from "@/constants/chars";
import { QUERY_PARAMS } from "@/constants/queryParams";
import { IFamilyDocumentTopics, TNestedSearchLabel, TTableColumn, TTableRow } from "@/types";
import { category, eventType } from "@/utils/documentGraph";
import { deflateFilters } from "@/utils/filters/deflate";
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

export const getTopicDrawerDocumentTableRows = (
  family: TGraphDocument,
  familyTopics: IFamilyDocumentTopics,
  topic: TNestedSearchLabel
): TTableRow<TDocumentMentionsTableColumnId>[] => {
  const topicQuery = getTopicQuery(topic);

  return familyTopics.documents.reduce((rows, document) => {
    const mentions = document.conceptCounts[topic.id.split(ID_SEPARATOR)[1]];
    if (!mentions) return rows;

    const contextLines: string[] = [];

    if (category(family) === "Litigation") {
      const documentFromFamily = (family.children ?? []).find((doc) => doc.id === document.importId);
      const event = documentFromFamily?.events[0];

      if (event?.timestamp) {
        contextLines.push(formatDateShort(new Date(event.timestamp)), firstCase(eventType(documentFromFamily, event)));
      }
    }

    return [
      ...rows,
      {
        id: document.importId,
        cells: {
          document: {
            label: (
              <div className="flex flex-col items-start gap-2">
                <PageLink href={"/documents/" + document.slug} query={topicQuery} className="block text-inky-blue font-medium hover:underline shrink">
                  {document.title}
                </PageLink>
                {contextLines && (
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
            label: "~" + mentions,
            value: mentions,
          },
        },
      },
    ];
  }, []);
};
