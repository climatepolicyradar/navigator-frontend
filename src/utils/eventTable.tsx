import orderBy from "lodash/orderBy";
import { ReactNode } from "react";

import { TGraphDocument, TGraphEvent } from "@/api/documentGraph";
import { PageLink, TQueryOverrides } from "@/components/atoms/pageLink/PageLink";
import { ViewMore } from "@/components/molecules/viewMore/ViewMore";
import { ARROW_UP_RIGHT, ID_SEPARATOR } from "@/constants/chars";
import { DEFAULT_DOCUMENT_TITLE } from "@/constants/document";
import { FILING_DATE_EVENT_TYPES } from "@/constants/events";
import { getLanguage } from "@/helpers/getLanguage";
import { getMainDocuments } from "@/helpers/getMainDocuments";
import { IFamilyDocumentTopics, TTableColumn, TTableRow } from "@/types";
import { TLegalConcepts } from "@/utils/buildConceptHierarchy";
import { documentType, eventType, familyMetadata, isPdf, languages, role } from "@/utils/documentGraph";
import { flattenCountedLabels } from "@/utils/labels/flattenCountedLabels";

import { getMostSpecificCourts } from "./getMostSpecificCourts";
import { joinTailwindClasses } from "./tailwind";
import { firstCase } from "./text/firstCase";
import { formatDateShort } from "./timedate";

/* Columns */

export type TEventTableColumnId = "caseNumber" | "caseTitle" | "court" | "date" | "document" | "topics" | "type";
type TEventTableColumn = TTableColumn<TEventTableColumnId>;

export const getEventTableColumns = ({
  hasTopics = false,
  isLitigation,
  showFamilyColumns = false,
}: {
  hasTopics?: boolean;
  isLitigation: boolean;
  showFamilyColumns?: boolean;
}) => {
  const columns: TEventTableColumn[] = [
    { id: "date", name: "Filing Date", sortable: true, fraction: 2 },
    { id: "document", fraction: 6 },
    { id: "type", sortable: true, sortOptions: [{ label: "Group by type", order: "asc" }], fraction: 2 },
    { id: "topics", name: "Topics", fraction: 4 },
    { id: "caseNumber", name: "Case Number", fraction: 2 },
    { id: "court" },
    { id: "caseTitle", name: "Case", fraction: 2 },
  ];

  // Remove columns based on context of the document or family
  const columnsToRemove: TEventTableColumnId[] = [];
  if (!hasTopics) columnsToRemove.push("topics");
  if (!showFamilyColumns) columnsToRemove.push("caseNumber", "court", "caseTitle");

  if (!isLitigation) {
    columnsToRemove.push("date", "type");
  }

  return columns.filter((column) => !columnsToRemove.includes(column.id));
};

/* Rows */

const MAX_TOPICS_PER_DOCUMENT = 4;

export type TEventTableRow = TTableRow<TEventTableColumnId>;

type TOwnedEvent = {
  event: TGraphEvent;
  owner: TGraphDocument;
};

type TEventRowData = {
  family: TGraphDocument;
  event?: TOwnedEvent;
  document?: TGraphDocument;
};

const firstEvent = (owner: TGraphDocument): TOwnedEvent | undefined => (owner.events[0] ? { event: owner.events[0], owner } : undefined);

const isFilingEvent = ({ event, owner }: TOwnedEvent): boolean => FILING_DATE_EVENT_TYPES.includes(eventType(owner, event));

export const getCaseNumbers = (family: TGraphDocument): string | null => familyMetadata(family).case_number?.join(", ") || null;

export const getCourts = (family: TGraphDocument, legalConcepts: TLegalConcepts): string | null =>
  getMostSpecificCourts(legalConcepts[family.id] ?? [])
    .map((concept) => concept.value)
    .join(", ") || null;

export const getEventTableRowsData = (family: TGraphDocument): TEventRowData[] => {
  const familyEvent = firstEvent(family);
  const eventRows: TEventRowData[] = familyEvent ? [{ family, event: familyEvent }] : [];
  const documentRows: TEventRowData[] = (family.children ?? []).map((document) => ({ family, event: firstEvent(document), document }));
  return [...eventRows, ...documentRows];
};

const getFamilyDocuments = (family: TGraphDocument): TEventRowData[] => (family.children ?? []).map((document) => ({ family, document }));

const linkClasses = "block text-[#0038a9] underline underline-offset-4 decoration-[#d1d5db] hover:decoration-[#6b7280]";

export const getDocumentLink = (
  document: TGraphDocument,
  isMainDocument: boolean,
  isLitigation: boolean,
  // The search to hand the document page, as its own base params. The destination searches
  // passages, so a table inside a search passes what that search can apply rather than letting
  // the whole page query be inherited.
  search?: TQueryOverrides
): React.ReactNode => {
  const canPreview = !!document.slug && isPdf(document);
  const sourceUrl = document.source?.type === "external" ? document.source.url : undefined;

  if (canPreview) {
    return (
      <PageLink
        aria-label="Document link"
        keepQuery
        query={search}
        href={`/documents/${document.slug}`}
        className={joinTailwindClasses(linkClasses, (isMainDocument || isLitigation) && "font-medium")}
      >
        {document.title || DEFAULT_DOCUMENT_TITLE}
      </PageLink>
    );
  }

  if (sourceUrl) {
    return (
      <PageLink external href={sourceUrl} className={joinTailwindClasses(linkClasses, (isMainDocument || isLitigation) && "font-medium")}>
        {document.title} (External page {ARROW_UP_RIGHT})
      </PageLink>
    );
  }

  return (
    <>
      {document.title} <br />{" "}
      {!isLitigation && (
        <span className="text-sm">
          (We do not have this document in our database.{" "}
          <PageLink href="/contact" className="underline hover:text-[#0038a9]">
            Contact us
          </PageLink>{" "}
          if you can help us find it)
        </span>
      )}
    </>
  );
};

const getDocumentCell = (
  isLitigation: boolean,
  isMainDocument: boolean,
  document?: TGraphDocument,
  event?: TOwnedEvent,
  search?: TQueryOverrides
): ReactNode => {
  const eventDocument = event && event.owner !== document ? undefined : document;
  const actionTaken = eventDocument?.attributes?.type === "litigation_case_document" ? eventDocument.attributes.action_taken : null;
  const description = event && eventDocument ? eventDocument.description : null;
  const documentRole = document ? role(document) : "";
  const documentTypeValue = document ? documentType(document) : null;
  const language = document ? languages(document)[0] : undefined;

  return (
    <div className="flex flex-col gap-2">
      {isLitigation && (
        <>
          {document && <div>{getDocumentLink(document, isMainDocument, isLitigation, search)}</div>}
          {actionTaken && <div className="italic">{actionTaken}</div>}
          {description && (
            <ViewMore context="event-table-document-cell" maxHeight={80}>
              <div dangerouslySetInnerHTML={{ __html: description }} />
            </ViewMore>
          )}
        </>
      )}
      {!isLitigation && (
        <>
          <div>{getDocumentLink(document, isMainDocument, isLitigation, search)}</div>
          {documentRole && (
            <span className={`${documentRole.toLowerCase().includes("main") ? "font-medium" : ""}`}>
              {firstCase(documentRole.toLowerCase()) + (documentRole.toLowerCase().includes("main") ? " document" : "")}
            </span>
          )}
          {documentTypeValue && <div className="italic">{documentTypeValue}</div>}
          {language && (
            <div>
              {getLanguage(language)} {document.variant && `(${document.variant})`}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export const getEventTableRows = ({
  families,
  familyTopics,
  legalConcepts = {},
  documentEventsOnly = false,
  documentRowClick,
  language,
  isLitigation,
  search,
}: {
  families: TGraphDocument[];
  familyTopics?: IFamilyDocumentTopics | null;
  legalConcepts?: TLegalConcepts;
  documentEventsOnly?: boolean;
  documentRowClick?: (rowId: string) => void;
  language?: string;
  isLitigation: boolean;
  // The search to carry to the document page, when the table sits inside one
  search?: TQueryOverrides;
}): TEventTableRow[] => {
  const rows: TEventTableRow[] = [];
  const topicsData = familyTopics ? flattenCountedLabels(familyTopics.topics) : [];

  // Populate rows of data differently for litigation where we have events on documents to pull from
  const rowsData = isLitigation ? families.map(getEventTableRowsData).flat() : families.map(getFamilyDocuments).flat();

  rowsData.forEach(({ family, event, document }) => {
    // Some document events don't have corresponding documents, so keep those even when documentEventsOnly
    if (documentEventsOnly && event && isFilingEvent(event)) return;

    const date = event?.event.timestamp ? new Date(event.event.timestamp) : null;

    const [mainDocuments] = getMainDocuments(family.children ?? []);
    const isMainDocument = Boolean(document && mainDocuments.find((mainDocument) => mainDocument.slug === document.slug));

    /* Topics */

    let topicsDisplay: ReactNode = null;
    if (document && document.slug && familyTopics) {
      const documentTopicsData = familyTopics.documents.find((doc) => doc.importId === document.id)?.conceptCounts ?? {};

      const sortedTopics = orderBy(Object.entries(documentTopicsData), ["1"], ["desc"]);
      const someTopicsHidden = sortedTopics.length > MAX_TOPICS_PER_DOCUMENT;

      const topicLinks = sortedTopics.slice(0, MAX_TOPICS_PER_DOCUMENT).map(([topicId]) => {
        const [wikibaseId, fallbackLabel] = topicId.split(":");
        const topic = topicsData.find((concept) => concept.id === `concept${ID_SEPARATOR}${wikibaseId}`);

        // TODO investigate references to topics not in API response
        if (!topic) return null;

        return <span key={topicId}>{firstCase(topic?.value || fallbackLabel)}</span>;
      });

      topicsDisplay = (
        <div className="flex flex-col gap-1 items-start">
          {topicLinks}
          {someTopicsHidden && <span>+ {sortedTopics.length - MAX_TOPICS_PER_DOCUMENT} more</span>}
        </div>
      );
    }

    /* Everything else */

    const row: TEventTableRow = {
      id: `${document?.id || ""}:${event ? event.owner.id : ""}`,
      cells: {
        caseNumber: getCaseNumbers(family),
        caseTitle: family.title,
        court: getCourts(family, legalConcepts),
        date: date
          ? {
              label: formatDateShort(date, language),
              // Ensures the first event displays first even if it shares a date with other events
              value: `${date.getTime()}-${isFilingEvent(event) ? "0" : "1"}`,
            }
          : null,
        document: {
          label: getDocumentCell(isLitigation, isMainDocument, document, event, search),
          value: isMainDocument,
        },
        topics: { label: topicsDisplay, value: "" },
        type: event ? eventType(event.owner, event.event) : null,
      },
    };

    if (documentEventsOnly && document) {
      row.onClick = (clickedRow) => documentRowClick(clickedRow.id);
    }

    rows.push(row);
  });

  return rows;
};

// Returns the date of the first document in a case
// Uses each document's event over the family's own, as often the family's is the start of a year, so no good for sorting
export const getCaseFirstDocumentDate = (family: TGraphDocument): string =>
  (family.children ?? [])
    .map((document) => document.events[0]?.timestamp)
    .filter((timestamp): timestamp is string => !!timestamp)
    .sort()[0] || "";
