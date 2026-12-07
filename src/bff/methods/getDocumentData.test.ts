import { describe, expect, it } from "vitest";

import { documentGraphHandler } from "@/tests/mocks/api/documentGraphHandlers";
import { server } from "@/tests/mocks/server";
import { TGraphDocument, TNestedSearchLabel } from "@/types";

import { getDocumentData } from "./getDocumentData";

const slug = "west-virginia-v-epa-order_c71e";

const concept: TNestedSearchLabel = { id: "concept::Q1", type: "concept", value: "Climate", count: 1, children: [] };

const graphDocument = (overrides: Partial<TGraphDocument>): TGraphDocument => ({
  id: "Sabin.document.69.612",
  type: "document",
  slug,
  title: "West Virginia v. EPA - order",
  description: null,
  published_date: null,
  last_updated_date: null,
  source: null,
  variant: null,
  attributes: null,
  attribution: null,
  labels: [],
  taxonomy: [concept],
  events: [],
  parents: null,
  children: null,
  ...overrides,
});

const sibling = graphDocument({ id: "Sabin.document.69.613", slug: "sibling" });
const family = graphDocument({ id: "Sabin.family.69.0", type: "principal", slug: "west-virginia-v-epa_bb31", children: [sibling] });
const document = graphDocument({ parents: [family] });

describe("getDocumentData", () => {
  it("returns the document with its family, keeping only the document's own taxonomy", async () => {
    server.use(documentGraphHandler(slug, { body: document }));
    const result = await getDocumentData(slug);
    expect(result?.taxonomy).toEqual([concept]);
    expect(result?.parents[0].slug).toBe("west-virginia-v-epa_bb31");
    expect(result?.parents[0].taxonomy).toBeNull();
    expect(result?.parents[0].children[0].taxonomy).toBeNull();
  });

  it("returns null when no document has the slug", async () => {
    server.use(documentGraphHandler(slug, { status: 404 }));
    expect(await getDocumentData(slug)).toBeNull();
  });

  it("returns null when the slug is not a document", async () => {
    server.use(documentGraphHandler(slug, { body: { ...family, parents: [] } }));
    expect(await getDocumentData(slug)).toBeNull();
  });

  it("returns null when the document has no family", async () => {
    server.use(documentGraphHandler(slug, { body: { ...document, parents: [] } }));
    expect(await getDocumentData(slug)).toBeNull();
  });

  it("throws when the search API fails", async () => {
    server.use(documentGraphHandler(slug, { status: 500 }));
    await expect(getDocumentData(slug)).rejects.toThrow("Search API error: 500");
  });
});
