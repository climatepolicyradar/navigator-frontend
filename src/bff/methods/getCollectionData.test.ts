import { describe, expect, it } from "vitest";

import { COLLECTION_STUB } from "@/stubs/collectionStub";
import { documentGraphHandler } from "@/tests/mocks/api/documentGraphHandlers";
import { server } from "@/tests/mocks/server";

import { getCollectionData } from "./getCollectionData";

describe("getCollectionData", () => {
  it("returns the collection's graph on the happy path", async () => {
    server.use(documentGraphHandler(COLLECTION_STUB.slug, { body: COLLECTION_STUB }));

    const result = await getCollectionData(COLLECTION_STUB.slug);

    expect(result?.children.length).toEqual(COLLECTION_STUB.children.length);
  });

  it("throws when the graph fetch fails", async () => {
    server.use(documentGraphHandler(COLLECTION_STUB.slug, { status: 500 }));

    await expect(getCollectionData(COLLECTION_STUB.slug)).rejects.toThrow("Search API error: 500");
  });

  it("returns null when the slug belongs to something other than a collection", async () => {
    server.use(documentGraphHandler(COLLECTION_STUB.slug, { body: { ...COLLECTION_STUB, type: "principal" } }));

    expect(await getCollectionData(COLLECTION_STUB.slug)).toBeNull();
  });
});
