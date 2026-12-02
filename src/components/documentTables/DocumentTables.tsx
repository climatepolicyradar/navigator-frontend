import orderBy from "lodash/orderBy";
import { ReactNode, useSyncExternalStore } from "react";

import { PageLink, TQueryOverrides } from "@/components/atoms/pageLink/PageLink";
import { ViewMore } from "@/components/molecules/viewMore/ViewMore";
import { InteractiveTable } from "@/components/organisms/interactiveTable/InteractiveTable";
import { ARROW_UP_RIGHT } from "@/constants/chars";
import { DEFAULT_DOCUMENT_TITLE } from "@/constants/document";
import { getLanguage } from "@/helpers/getLanguage";
import { TGraphDocument, TLitigationCase, TLitigationCollection, TTableColumn, TTableRow } from "@/types";
import { documentType, languageIsoCodes, mentions } from "@/utils/labels";
import { flattenCountedLabels } from "@/utils/labels/flattenCountedLabels";
import { getCourts } from "@/utils/litigationCase";
import { sourceContentType } from "@/utils/sourceContentType";
import { firstCase } from "@/utils/text/firstCase";
import { formatDateShort } from "@/utils/timedate";

const MAX_TOPICS_PER_DOCUMENT = 4;

const linkClasses = "block text-[#0038a9] underline underline-offset-4 decoration-[#d1d5db] hover:decoration-[#6b7280]";

const labelValue = (document: TGraphDocument, relationship: string): string | null =>
  document.labels.find((label) => label.relationship === relationship)?.value ?? null;

const topics = (document: TGraphDocument): string[] =>
  orderBy(
    flattenCountedLabels(document.taxonomy ?? []).filter((topic) => topic.type === "concept"),
    [(topic) => mentions(document, topic.id)],
    ["desc"]
  ).map((topic) => topic.value);

const dateCell = (timestamp: string | null | undefined) => {
  if (!timestamp) return null;

  return {
    label: <LocalDate date={new Date(timestamp)} />,
    value: timestamp,
  };
};

const subscribeToLanguage = (onChange: () => void) => {
  window.addEventListener("languagechange", onChange);
  return () => window.removeEventListener("languagechange", onChange);
};

type TLocalDateProps = {
  date: Date;
};

const LocalDate = ({ date }: TLocalDateProps) => {
  const language = useSyncExternalStore<string | undefined>(
    subscribeToLanguage,
    () => navigator.language,
    () => undefined
  );

  return <>{formatDateShort(date, language)}</>;
};

type TDocumentLinkProps = {
  document: TGraphDocument;
  bold: boolean;
  search?: TQueryOverrides;
  children: ReactNode;
};

const DocumentLink = ({ document, bold, search, children }: TDocumentLinkProps) => {
  const className = bold ? `${linkClasses} font-medium` : linkClasses;

  if (document.slug && document.source?.type === "cdn" && document.source.url.toLowerCase().endsWith(".pdf")) {
    return (
      <PageLink aria-label="Document link" keepQuery query={search} href={`/documents/${document.slug}`} className={className}>
        {document.title || DEFAULT_DOCUMENT_TITLE}
      </PageLink>
    );
  }

  const external = document.source?.type === "cdn" ? document.source.source : document.source;

  if (external) {
    return (
      <PageLink external href={external.url} className={className}>
        {document.title || DEFAULT_DOCUMENT_TITLE} (External page {ARROW_UP_RIGHT})
      </PageLink>
    );
  }

  return <>{children}</>;
};

type TTopicsCellProps = {
  document: TGraphDocument;
};

const TopicsCell = ({ document }: TTopicsCellProps) => {
  const names = topics(document);

  return (
    <div className="flex flex-col gap-1 items-start">
      {names.slice(0, MAX_TOPICS_PER_DOCUMENT).map((name) => (
        <span key={name}>{firstCase(name)}</span>
      ))}
      {names.length > MAX_TOPICS_PER_DOCUMENT && <span>+ {names.length - MAX_TOPICS_PER_DOCUMENT} more</span>}
    </div>
  );
};

type TEventDocumentCellProps = {
  document: TGraphDocument;
  search?: TQueryOverrides;
};

const EventDocumentCell = ({ document, search }: TEventDocumentCellProps) => (
  <div className="flex flex-col gap-2">
    <DocumentLink document={document} bold search={search}>
      {document.title || DEFAULT_DOCUMENT_TITLE}
    </DocumentLink>
    {document.attributes?.type === "litigation_case_document" && <div className="italic">{document.attributes.action_taken}</div>}
    {document.description && (
      <ViewMore context="event-table-document-cell" maxHeight={80}>
        <div dangerouslySetInnerHTML={{ __html: document.description }} />
      </ViewMore>
    )}
  </div>
);

/* Case events: one case's documents as a timeline */

type TCaseEventsColumnId = "date" | "document" | "type" | "topics";

const CASE_EVENTS_COLUMNS: TTableColumn<TCaseEventsColumnId>[] = [
  { id: "date", name: "Filing Date", sortable: true, fraction: 2 },
  { id: "document", fraction: 6 },
  { id: "type", sortable: true, sortOptions: [{ label: "Group by type", order: "asc" }], fraction: 2 },
  { id: "topics", name: "Topics", fraction: 4 },
];

type TCaseEventsTableProps = {
  caseDocument: TLitigationCase;
  includeCaseEvents?: boolean;
  maxRows?: number;
  onDocumentClick?: (document: TGraphDocument) => void;
  search?: TQueryOverrides;
};

export const CaseEventsTable = ({ caseDocument, includeCaseEvents = true, maxRows, onDocumentClick, search }: TCaseEventsTableProps) => {
  const documents = caseDocument.children ?? [];
  const columns = documents.every((document) => topics(document).length === 0)
    ? CASE_EVENTS_COLUMNS.filter((column) => column.id !== "topics")
    : CASE_EVENTS_COLUMNS;

  const caseEventRows = (includeCaseEvents ? caseDocument.events : []).map(
    (event, index): TTableRow<TCaseEventsColumnId> => ({
      id: `${caseDocument.id}:${index}`,
      cells: { date: dateCell(event.timestamp), document: null, type: event.value, topics: null },
    })
  );

  const documentRows: TTableRow<TCaseEventsColumnId>[] = documents.map((document) => ({
    onClick: onDocumentClick && (() => onDocumentClick(document)),
    id: document.id,
    cells: {
      date: dateCell(document.events[0]?.timestamp),
      document: { label: <EventDocumentCell document={document} search={search} />, value: "" },
      type: documentType(document),
      topics: { label: <TopicsCell document={document} />, value: "" },
    },
  }));

  return (
    <InteractiveTable<TCaseEventsColumnId>
      columns={columns}
      defaultSort={{ column: "date", order: "desc" }}
      maxRows={maxRows}
      rows={[...caseEventRows, ...documentRows]}
      tableClasses="min-w-250"
    />
  );
};

/* Collection events: every case's documents as one timeline */

type TCollectionEventsColumnId = "date" | "document" | "type" | "caseNumber" | "court" | "caseTitle";

const COLLECTION_EVENTS_COLUMNS: TTableColumn<TCollectionEventsColumnId>[] = [
  { id: "date", name: "Filing Date", sortable: true, fraction: 2 },
  { id: "document", fraction: 6 },
  { id: "type", sortable: true, sortOptions: [{ label: "Group by type", order: "asc" }], fraction: 2 },
  { id: "caseNumber", name: "Case Number", fraction: 2 },
  { id: "court" },
  { id: "caseTitle", name: "Case", fraction: 2 },
];

type TCollectionEventsTableProps = {
  collection: TLitigationCollection;
  maxRows?: number;
};

export const CollectionEventsTable = ({ collection, maxRows }: TCollectionEventsTableProps) => {
  const rows: TTableRow<TCollectionEventsColumnId>[] = collection.children.flatMap((caseDocument) => {
    const caseCells = { caseNumber: caseDocument.attributes.case_number, court: getCourts(caseDocument), caseTitle: caseDocument.title };

    const caseEventRows = caseDocument.events.map(
      (event, index): TTableRow<TCollectionEventsColumnId> => ({
        id: `${caseDocument.id}:${index}`,
        cells: { date: dateCell(event.timestamp), document: null, type: event.value, ...caseCells },
      })
    );

    const documentRows = (caseDocument.children ?? []).map((document) => ({
      id: document.id,
      cells: {
        date: dateCell(document.events[0]?.timestamp),
        document: { label: <EventDocumentCell document={document} />, value: "" },
        type: documentType(document),
        ...caseCells,
      },
    }));

    return [...caseEventRows, ...documentRows];
  });

  return (
    <InteractiveTable<TCollectionEventsColumnId>
      columns={COLLECTION_EVENTS_COLUMNS}
      rows={rows}
      defaultSort={{ column: "date", order: "desc" }}
      maxRows={maxRows}
    />
  );
};

/* Documents: a family's documents, main document first */

type TDocumentsColumnId = "document" | "topics";

const DOCUMENTS_COLUMNS: TTableColumn<TDocumentsColumnId>[] = [
  { id: "document", fraction: 6 },
  { id: "topics", name: "Topics", fraction: 4 },
];

const mainDocumentIds = (documents: TGraphDocument[]): Set<string> => {
  let mainDocuments = documents.filter((document) => labelValue(document, "role")?.toLowerCase().includes("main"));
  if (mainDocuments.length > 1) {
    mainDocuments = mainDocuments.filter((document) => !document.variant?.toLowerCase().includes("translation"));
  }
  if (mainDocuments.length > 1) {
    mainDocuments = mainDocuments.filter((document) => sourceContentType(document.source)?.toLowerCase().includes("application/pdf"));
  }
  return new Set(mainDocuments.map((document) => document.id));
};

type TDocumentCellProps = {
  document: TGraphDocument;
  isMain: boolean;
  search?: TQueryOverrides;
};

const DocumentCell = ({ document, isMain, search }: TDocumentCellProps) => {
  const role = labelValue(document, "role")?.toLowerCase();
  const type = documentType(document);
  const language = languageIsoCodes(document)[0];
  const hasMainRole = !!role?.includes("main");

  return (
    <div className="flex flex-col gap-2">
      <DocumentLink document={document} bold={isMain} search={search}>
        {document.title || DEFAULT_DOCUMENT_TITLE} <br />
        <span className="text-sm">
          (We do not have this document in our database.{" "}
          <PageLink href="/contact" className="underline hover:text-[#0038a9]">
            Contact us
          </PageLink>{" "}
          if you can help us find it)
        </span>
      </DocumentLink>
      {role && <span className={hasMainRole ? "font-medium" : ""}>{firstCase(role) + (hasMainRole ? " document" : "")}</span>}
      {type && <div className="italic">{type}</div>}
      {language && (
        <div>
          {getLanguage(language)} {document.variant && `(${document.variant})`}
        </div>
      )}
    </div>
  );
};

type TDocumentsTableProps = {
  family: TGraphDocument;
  onDocumentClick?: (document: TGraphDocument) => void;
  search?: TQueryOverrides;
};

export const DocumentsTable = ({ family, onDocumentClick, search }: TDocumentsTableProps) => {
  const documents = family.children ?? [];
  const columns = documents.some((document) => topics(document).length > 0) ? DOCUMENTS_COLUMNS : DOCUMENTS_COLUMNS.slice(0, 1);
  const mainIds = mainDocumentIds(documents);

  const rows: TTableRow<TDocumentsColumnId>[] = documents.map((document) => ({
    id: document.id,
    cells: {
      document: {
        label: <DocumentCell document={document} isMain={mainIds.has(document.id)} search={search} />,
        value: mainIds.has(document.id),
      },
      topics: { label: <TopicsCell document={document} />, value: "" },
    },
    onClick: onDocumentClick && (() => onDocumentClick(document)),
  }));

  return (
    <InteractiveTable<TDocumentsColumnId>
      columns={columns}
      rows={rows}
      defaultSort={{ column: "document", order: "desc" }}
      tableClasses="min-w-200"
    />
  );
};
