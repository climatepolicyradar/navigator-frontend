import { describe, expect, it } from "vitest";

import { FAMILY_NEW_STUB } from "@/stubs/familyNewStub";
import { documentGraphHandler } from "@/tests/mocks/api/documentGraphHandlers";
import { searchDocumentsHandler } from "@/tests/mocks/api/familyDataHandlers";
import { server } from "@/tests/mocks/server";

import { getFamilyData } from "./getFamilyData";

describe("getFamilyData", () => {
  it("returns the family's graph on the happy path", async () => {
    server.use(documentGraphHandler(FAMILY_NEW_STUB.slug, { body: FAMILY_NEW_STUB }), searchDocumentsHandler());

    const result = await getFamilyData(FAMILY_NEW_STUB.slug);

    expect([result.errors, result.data?.family.id]).toEqual([[], FAMILY_NEW_STUB.id]);
  });

  it("returns null data when the graph fetch fails", async () => {
    server.use(documentGraphHandler(FAMILY_NEW_STUB.slug, { status: 500 }));

    const result = await getFamilyData(FAMILY_NEW_STUB.slug);

    expect([result.data, result.errors[0].message]).toEqual([null, "Failed to fetch family data"]);
  });

  it("returns null data when the slug is not found", async () => {
    server.use(documentGraphHandler(FAMILY_NEW_STUB.slug, { status: 404 }));

    const result = await getFamilyData(FAMILY_NEW_STUB.slug);

    expect([result.data, result.errors]).toEqual([null, []]);
  });

  it("returns null data when the slug belongs to something other than a principal", async () => {
    server.use(documentGraphHandler(FAMILY_NEW_STUB.slug, { body: { ...FAMILY_NEW_STUB, type: "collection" } }));

    const result = await getFamilyData(FAMILY_NEW_STUB.slug);

    expect(result.data).toBeNull();
  });

  it("keeps the family's collections and documents from the graph", async () => {
    server.use(documentGraphHandler(FAMILY_NEW_STUB.slug, { body: FAMILY_NEW_STUB }), searchDocumentsHandler());

    const result = await getFamilyData(FAMILY_NEW_STUB.slug);

    expect([result.data.family.parents.length, result.data.family.children.length]).toEqual([
      FAMILY_NEW_STUB.parents.length,
      FAMILY_NEW_STUB.children.length,
    ]);
  });
});
