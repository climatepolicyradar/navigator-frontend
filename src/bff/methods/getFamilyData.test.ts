import { describe, expect, it } from "vitest";

import { documentGraphHandler } from "@/tests/mocks/api/documentGraphHandlers";
import { server } from "@/tests/mocks/server";
import { TGraphDocument, TNestedSearchLabel } from "@/types";

import { getFamilyData } from "./getFamilyData";

const slug = "texas-v-epa_d55f";

const concept: TNestedSearchLabel = { id: "concept::Q1", type: "concept", value: "Climate", count: 1, children: [] };

const graphDocument = (overrides: Partial<TGraphDocument>): TGraphDocument => ({
  id: "Sabin.family.3897.0",
  type: "principal",
  slug,
  title: "Texas v. EPA",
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
  parents: [],
  children: [],
  ...overrides,
});

const sibling = graphDocument({ id: "Sabin.family.3900.0", slug: "texas-v-epa-ii", parents: null, children: null });
const collection = graphDocument({ id: "Sabin.collection.3898.0", type: "collection", slug: "texas-v-epa_c1", children: [sibling] });
const document = graphDocument({ id: "Sabin.document.3897.3899", type: "document", slug: "texas-v-epa-decision", parents: null, children: null });
const family = graphDocument({ parents: [collection], children: [document] });

describe("getFamilyData", () => {
  it("returns the family with its documents, keeping their taxonomy but not the collections' or their families'", async () => {
    server.use(documentGraphHandler(slug, { body: family }));
    const result = await getFamilyData(slug);
    expect(result?.taxonomy).toEqual([concept]);
    expect(result?.children[0].taxonomy).toEqual([concept]);
    expect(result?.parents[0].slug).toBe("texas-v-epa_c1");
    expect(result?.parents[0].taxonomy).toBeNull();
    expect(result?.parents[0].children[0].taxonomy).toBeNull();
  });

  it("returns null when no document has the slug", async () => {
    server.use(documentGraphHandler(slug, { status: 404 }));
    expect(await getFamilyData(slug)).toBeNull();
  });

  it("returns null when the slug is not a principal", async () => {
    server.use(documentGraphHandler(slug, { body: document }));
    expect(await getFamilyData(slug)).toBeNull();
  });

  it("throws when the search API fails", async () => {
    server.use(documentGraphHandler(slug, { status: 500 }));
    await expect(getFamilyData(slug)).rejects.toThrow("Search API error: 500");
  });
});
