import { describe, expect, it } from "vitest";

import { FAMILY_NEW_STUB } from "@/stubs/familyNewStub";
import { documentGraphHandler } from "@/tests/mocks/api/documentGraphHandlers";
import { server } from "@/tests/mocks/server";

import { getDocumentData } from "./getDocumentData";

const familyDocument = { ...FAMILY_NEW_STUB.children[0], slug: "test-document-slug", parents: [FAMILY_NEW_STUB] };

describe("getDocumentData", () => {
  it("returns the document and its family on the happy path", async () => {
    server.use(documentGraphHandler(familyDocument.slug, { body: familyDocument }));

    const result = await getDocumentData(familyDocument.slug);

    expect([result.data?.document.id, result.data?.family.id]).toEqual([familyDocument.id, FAMILY_NEW_STUB.id]);
  });

  it("returns null data when the graph fetch fails", async () => {
    server.use(documentGraphHandler(familyDocument.slug, { status: 500 }));

    const result = await getDocumentData(familyDocument.slug);

    expect([result.data, result.errors[0].message]).toEqual([null, "Failed to fetch document data"]);
  });

  it("returns null data when the document has no family", async () => {
    server.use(documentGraphHandler(familyDocument.slug, { body: { ...familyDocument, parents: [] } }));

    const result = await getDocumentData(familyDocument.slug);

    expect(result.data).toBeNull();
  });
});
