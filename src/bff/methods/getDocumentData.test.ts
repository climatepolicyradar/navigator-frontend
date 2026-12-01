import { describe, expect, it } from "vitest";

import { FAMILY_NEW_STUB } from "@/stubs/familyNewStub";
import { documentGraphHandler } from "@/tests/mocks/api/documentGraphHandlers";
import { server } from "@/tests/mocks/server";

import { getDocumentData } from "./getDocumentData";

const familyDocument = { ...FAMILY_NEW_STUB.children[0], slug: "test-document-slug", parents: [FAMILY_NEW_STUB] };

describe("getDocumentData", () => {
  it("returns the document's graph on the happy path", async () => {
    server.use(documentGraphHandler(familyDocument.slug, { body: familyDocument }));

    const result = await getDocumentData(familyDocument.slug);

    expect([result?.id, result?.parents?.[0].id]).toEqual([familyDocument.id, FAMILY_NEW_STUB.id]);
  });

  it("throws when the graph fetch fails", async () => {
    server.use(documentGraphHandler(familyDocument.slug, { status: 500 }));

    await expect(getDocumentData(familyDocument.slug)).rejects.toThrow("Search API error: 500");
  });

  it("returns null when the slug belongs to something other than a document", async () => {
    server.use(documentGraphHandler(familyDocument.slug, { body: { ...familyDocument, type: "principal" } }));

    expect(await getDocumentData(familyDocument.slug)).toBeNull();
  });
});
