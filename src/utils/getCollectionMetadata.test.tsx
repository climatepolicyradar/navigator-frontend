import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TGraphDocument } from "@/api/documentGraph";
import { EN_DASH } from "@/constants/chars";
import { TLegalConcepts } from "@/utils/buildConceptHierarchy";
import { containsStringInReactNode } from "@/utils/test-utils/containsStringInReactNode";

import { getCollectionMetadata } from "./getCollectionMetadata";

const graphDocument = (overrides: Partial<TGraphDocument>): TGraphDocument => ({
  id: "family-1",
  type: "principal",
  slug: null,
  title: "Case 1",
  description: null,
  published_date: null,
  last_updated_date: null,
  source: null,
  variant: null,
  attributes: null,
  attribution: null,
  labels: [],
  events: [],
  parents: null,
  children: null,
  ...overrides,
});

const filing = (timestamp: string) => [{ timestamp, value: "Filing" }];

const collectionOf = (families: TGraphDocument[]): TGraphDocument =>
  graphDocument({ id: "collection-1", type: "collection", title: "Test Collection", description: "Test Description", children: families });

const caseFamily = graphDocument({
  attributes: { type: "litigation_case", case_number: null, provider_id: "1", status: "Example status." },
  children: [graphDocument({ id: "doc-1", type: "document", events: filing("2020-01-01T00:00:00Z") })],
  events: filing("2019-01-01T00:00:00Z"),
});

describe("getCollectionMetadata", () => {
  it("returns the earliest filing year across families and their documents", () => {
    expect(getCollectionMetadata(collectionOf([caseFamily]), {})[0]).toEqual({ label: "Filing date", value: 2019 });
  });

  it("returns EN_DASH when nothing has a filing date", () => {
    expect(getCollectionMetadata(collectionOf([graphDocument({})]), {})[0]).toEqual({ label: "Filing date", value: EN_DASH });
  });

  it("returns the first family's status", () => {
    expect(getCollectionMetadata(collectionOf([caseFamily]), {})[1]).toEqual({ label: "Status", value: "Example status." });
  });

  it("returns the collection description for 'At issue'", () => {
    expect(getCollectionMetadata(collectionOf([caseFamily]), {})[2]).toEqual({ label: "At issue", value: "Test Description" });
  });

  it("renders the first family's case categories and principal laws", () => {
    const legalConcepts: TLegalConcepts = {
      "family-1": [
        { id: "case_category::Regulatory", type: "case_category", value: "Regulatory", children: [] },
        { id: "principal_law::CEQA", type: "principal_law", value: "CEQA", children: [] },
      ],
    };

    const result = getCollectionMetadata(collectionOf([caseFamily]), legalConcepts);
    render(
      <>
        {result[3].value}
        {result[4].value}
      </>
    );

    expect([screen.getByText("Regulatory"), screen.getByText("CEQA")]).toHaveLength(2);
  });

  it("handles a collection with no families", () => {
    const result = getCollectionMetadata(collectionOf([]), {});

    expect(result.map((item) => containsStringInReactNode(item.value, EN_DASH))).toEqual([true, true, false, true, true]);
  });
});
