import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";

import { EN_DASH } from "@/constants/chars";
import { TGraphDocument, TLitigationCase, TLitigationCollection, TNestedSearchLabel } from "@/types";
import { containsStringInReactNode } from "@/utils/test-utils/containsStringInReactNode";

import { getCollectionMetadata } from "./getCollectionMetadata";

const graphDocument = (overrides: Partial<TGraphDocument> = {}): TGraphDocument => ({
  id: "",
  type: "document",
  slug: null,
  title: null,
  description: null,
  published_date: null,
  last_updated_date: null,
  source: null,
  variant: null,
  attributes: null,
  attribution: null,
  labels: [],
  taxonomy: null,
  events: [],
  parents: null,
  children: null,
  ...overrides,
});

const filedDocument = (timestamp: string | null): TGraphDocument => graphDocument({ events: [{ timestamp, value: "Filed" }] });

const litigationCase = (overrides: Partial<TLitigationCase> = {}): TLitigationCase => ({
  ...graphDocument({ type: "principal" }),
  attributes: { type: "litigation_case", case_number: null, provider_id: "1", status: "Example status." },
  ...overrides,
});

const collectionOf = (cases: TLitigationCase[]): TLitigationCollection => ({
  ...graphDocument({ type: "collection", title: "Test Collection", description: "Test Description", slug: "test-collection" }),
  children: cases,
});

const node = (id: string, type: string, value: string): TNestedSearchLabel => ({ id, type, value, children: [] });

describe("getCollectionMetadata", () => {
  it("returns the year of the earliest filed document", () => {
    const collection = collectionOf([
      litigationCase({ children: [filedDocument("2020-01-01T00:00:00Z")] }),
      litigationCase({ children: [filedDocument("2019-01-01T00:00:00Z")] }),
    ]);
    const result = getCollectionMetadata(collection);
    expect(result[0].label).toBe("Filing date");
    expect(result[0].value).toBe(2019);
  });

  it("returns EN_DASH if no document has a date", () => {
    const result = getCollectionMetadata(collectionOf([litigationCase({ children: [filedDocument(null)] })]));
    expect(result[0].value).toBe(EN_DASH);
  });

  it("returns EN_DASH if no documents are present", () => {
    const result = getCollectionMetadata(collectionOf([litigationCase()]));
    expect(result[0].value).toBe(EN_DASH);
  });

  it("returns status from the first case", () => {
    const result = getCollectionMetadata(collectionOf([litigationCase()]));
    expect(result[1].label).toBe("Status");
    expect(result[1].value).toBe("Example status.");
  });

  it("returns EN_DASH if status is empty", () => {
    const collection = collectionOf([litigationCase({ attributes: { type: "litigation_case", case_number: null, provider_id: "1", status: "" } })]);
    expect(getCollectionMetadata(collection)[1].value).toBe(EN_DASH);
  });

  it("returns collection description for 'At issue'", () => {
    const result = getCollectionMetadata(collectionOf([litigationCase()]));
    expect(result[2].label).toBe("At issue");
    expect(result[2].value).toBe("Test Description");
  });

  it("renders case categories and principal laws", () => {
    const collection = collectionOf([
      litigationCase({
        taxonomy: [node("case_category::A", "case_category", "Category A"), node("principal_law::X", "principal_law", "Law X")],
      }),
    ]);
    const result = getCollectionMetadata(collection);
    expect(result[3].label).toContain("Case category");
    expect(result[4].label).toContain("Principal law");
    render(
      <>
        {result[3].value}
        {result[4].value}
      </>
    );
    expect(screen.getByText("Category A")).toBeInTheDocument();
    expect(screen.getByText("Law X")).toBeInTheDocument();
  });

  it("leaves out case categories the case is not labelled with", () => {
    const shared = { ...node("case_category::Industry", "case_category", "Industry Lawsuits"), count: 1 };
    const federal = { ...node("case_category::Federal", "case_category", "Federal Claims"), count: 1, children: [shared] };
    const state = { ...node("case_category::State", "case_category", "State Claims"), count: 0, children: [shared] };
    const result = getCollectionMetadata(collectionOf([litigationCase({ taxonomy: [federal, state] })]));
    render(<>{result[3].value}</>);
    expect(screen.getByText("Federal Claims → Industry Lawsuits")).toBeInTheDocument();
    expect(screen.queryByText(/State Claims/)).not.toBeInTheDocument();
  });

  it("renders EN_DASH if no case categories or laws", () => {
    const result = getCollectionMetadata(collectionOf([litigationCase()]));
    expect(containsStringInReactNode(result[3].value, EN_DASH)).toBe(true);
    expect(containsStringInReactNode(result[4].value, EN_DASH)).toBe(true);
  });

  it("handles a collection with no cases", () => {
    const result = getCollectionMetadata(collectionOf([]));
    expect(result[0].value).toBe(EN_DASH);
    expect(result[1].value).toBe(EN_DASH);
    expect(result[2].value).toBe("Test Description");
    expect(containsStringInReactNode(result[3].value, EN_DASH)).toBe(true);
    expect(containsStringInReactNode(result[4].value, EN_DASH)).toBe(true);
  });
});
