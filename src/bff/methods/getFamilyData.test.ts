import { describe, expect, it } from "vitest";

import { FAMILY_NEW_STUB } from "@/stubs/familyNewStub";
import { documentGraphHandler } from "@/tests/mocks/api/documentGraphHandlers";
import { server } from "@/tests/mocks/server";

import { getFamilyData } from "./getFamilyData";

describe("getFamilyData", () => {
  it("returns the family's graph with its collections and documents", async () => {
    server.use(documentGraphHandler(FAMILY_NEW_STUB.slug, { body: FAMILY_NEW_STUB }));

    const result = await getFamilyData(FAMILY_NEW_STUB.slug);

    expect([result?.id, result?.parents?.length, result?.children?.length]).toEqual([
      FAMILY_NEW_STUB.id,
      FAMILY_NEW_STUB.parents.length,
      FAMILY_NEW_STUB.children.length,
    ]);
  });

  it("throws when the graph fetch fails", async () => {
    server.use(documentGraphHandler(FAMILY_NEW_STUB.slug, { status: 500 }));

    await expect(getFamilyData(FAMILY_NEW_STUB.slug)).rejects.toThrow("Search API error: 500");
  });

  it("returns null when the slug is not found", async () => {
    server.use(documentGraphHandler(FAMILY_NEW_STUB.slug, { status: 404 }));

    expect(await getFamilyData(FAMILY_NEW_STUB.slug)).toBeNull();
  });

  it("returns null when the slug belongs to something other than a principal", async () => {
    server.use(documentGraphHandler(FAMILY_NEW_STUB.slug, { body: { ...FAMILY_NEW_STUB, type: "collection" } }));

    expect(await getFamilyData(FAMILY_NEW_STUB.slug)).toBeNull();
  });
});
