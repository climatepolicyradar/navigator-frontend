import { render, screen } from "@testing-library/react";
import mockRouter from "next-router-mock";
import * as nextRouterMock from "next-router-mock";
import { vi } from "vitest";

import { TGraphDocument } from "@/api/documentGraph";

import { getDocumentLink, getEventTableRows } from "./eventTable";

vi.mock("next/router", () => nextRouterMock);

const graphDocument = (overrides: Partial<TGraphDocument>): TGraphDocument => ({
  id: "doc-1",
  type: "document",
  slug: null,
  title: "Document 1",
  description: null,
  published_date: null,
  last_updated_date: null,
  source: null,
  variant: null,
  attributes: null,
  attribution: null,
  labels: [],
  taxonomy: null,
  events: [],
  parents: null,
  children: null,
  ...overrides,
});

const filed = { timestamp: "2021-01-01T00:00:00Z", value: "Filed" };

describe("getEventTableRows", () => {
  it("returns no rows for a family without documents", () => {
    const family = graphDocument({ id: "family-1", type: "principal", events: [filed], children: [] });

    expect(getEventTableRows({ families: [family], isLitigation: false })).toEqual([]);
  });

  it("returns a row per document event for litigation", () => {
    const family = graphDocument({ id: "family-1", type: "principal", children: [graphDocument({ events: [filed] })] });

    expect(getEventTableRows({ families: [family], isLitigation: true }).map((row) => row.id)).toEqual(["doc-1:doc-1"]);
  });

  it("returns the family's own event as well as its documents' events", () => {
    const family = graphDocument({ id: "family-1", type: "principal", events: [filed], children: [graphDocument({ events: [filed] })] });

    expect(getEventTableRows({ families: [family], isLitigation: true }).map((row) => row.id)).toEqual([":family-1", "doc-1:doc-1"]);
  });
});

describe("getDocumentLink", () => {
  it("does not link to /documents/null when the document has no slug", () => {
    const document = graphDocument({ source: { type: "cdn", url: "https://example.com/doc.pdf" } });

    render(<>{getDocumentLink(document, false, false)}</>);

    expect(screen.queryByRole("link", { name: /document 1/i })).not.toBeInTheDocument();
    expect(screen.getByText(/we do not have this document/i)).toBeInTheDocument();
  });

  it("links to the document preview when a slug is present", () => {
    const document = graphDocument({ slug: "document-1", source: { type: "cdn", url: "https://example.com/doc.pdf" } });

    render(<>{getDocumentLink(document, false, false)}</>);

    expect(screen.getByRole("link")).toHaveAttribute("href", expect.stringContaining("/documents/document-1"));
  });

  it("links out to an external source", () => {
    const document = graphDocument({ source: { type: "external", url: "https://example.com/page" } });

    render(<>{getDocumentLink(document, false, false)}</>);

    expect(screen.getByRole("link")).toHaveAttribute("href", "https://example.com/page");
  });

  it("passes on only the search given to it", () => {
    mockRouter.setCurrentUrl("/search?q=electrification&filters=%7B%22op%22%3A%22and%22%7D&sort=date%3Adesc");
    const document = graphDocument({ slug: "document-1", source: { type: "cdn", url: "https://example.com/doc.pdf" } });

    render(<>{getDocumentLink(document, false, false, { q: "electrification", filters: null, sort: null })}</>);

    const href = screen.getByRole("link").getAttribute("href");
    expect(href).toContain("q=electrification");
    expect(href).not.toContain("filters=");
    expect(href).not.toContain("sort=");
  });
});
