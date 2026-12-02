import { describe, expect, it } from "vitest";

import { COLLECTION_STUB } from "@/stubs/collectionStub";
import { documentGraphHandler } from "@/tests/mocks/api/documentGraphHandlers";
import { server } from "@/tests/mocks/server";
import { TGraphDocument } from "@/types";

import { getCollectionData } from "./getCollectionData";

const slug = COLLECTION_STUB.slug;

describe("getCollectionData", () => {
  it("returns a litigation collection", async () => {
    server.use(documentGraphHandler(slug, { body: COLLECTION_STUB }));

    const collection = await getCollectionData(slug);

    expect(collection?.children).toHaveLength(1);
    expect(collection?.children[0].attributes.case_number).toBe("18-36082");
  });

  it("returns null when no document has the slug", async () => {
    server.use(documentGraphHandler(slug, { status: 404 }));

    expect(await getCollectionData(slug)).toBeNull();
  });

  it("returns null when the slug is not a collection", async () => {
    server.use(documentGraphHandler(slug, { body: { ...COLLECTION_STUB, type: "principal" } }));

    expect(await getCollectionData(slug)).toBeNull();
  });

  it("returns null when the collection has no litigation cases", async () => {
    const policy: TGraphDocument = { ...COLLECTION_STUB.children[0], attributes: null };
    server.use(documentGraphHandler(slug, { body: { ...COLLECTION_STUB, children: [policy] } }));

    expect(await getCollectionData(slug)).toBeNull();
  });

  it("throws when the search API fails", async () => {
    server.use(documentGraphHandler(slug, { status: 500 }));

    await expect(getCollectionData(slug)).rejects.toThrow("Search API error: 500");
  });
});
