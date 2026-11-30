import { describe, expect, it } from "vitest";

import { COLLECTION_STUB } from "@/stubs/collectionStub";
import { documentGraphHandler } from "@/tests/mocks/api/documentGraphHandlers";
import { server } from "@/tests/mocks/server";

import { getCollectionData } from "./getCollectionData";

describe("getCollectionData", () => {
  it("returns the collection's graph on the happy path", async () => {
    server.use(documentGraphHandler(COLLECTION_STUB.slug, { body: COLLECTION_STUB }));

    const result = await getCollectionData(COLLECTION_STUB.slug);

    expect([result.errors, result.data?.collection.children.length]).toEqual([[], COLLECTION_STUB.children.length]);
  });

  it("returns null data when the graph fetch fails", async () => {
    server.use(documentGraphHandler(COLLECTION_STUB.slug, { status: 500 }));

    const result = await getCollectionData(COLLECTION_STUB.slug);

    expect([result.data, result.errors[0].message]).toEqual([null, "Failed to fetch collection data"]);
  });

  it("returns null data when the slug belongs to something other than a collection", async () => {
    server.use(documentGraphHandler(COLLECTION_STUB.slug, { body: { ...COLLECTION_STUB, type: "principal" } }));

    const result = await getCollectionData(COLLECTION_STUB.slug);

    expect(result.data).toBeNull();
  });
});
