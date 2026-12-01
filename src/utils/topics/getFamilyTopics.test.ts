import { describe, expect, it } from "vitest";

import { TGraphDocument, TGraphLabel } from "@/api/documentGraph";
import { TNestedSearchLabel } from "@/types";

import { getFamilyTopics } from "./getFamilyTopics";

const concept = (wikibaseId: string, mentions: number): TGraphLabel => ({
  id: `concept::${wikibaseId}`,
  value: wikibaseId,
  relationship: "concept",
  mention_count: mentions,
});

const node = (id: string, type: string, count: number, children: TNestedSearchLabel[] = []): TNestedSearchLabel => ({
  id,
  type,
  value: id,
  count,
  children,
});

const graphDocument = (overrides: Partial<TGraphDocument>): TGraphDocument => ({
  id: "family-1",
  type: "principal",
  slug: "family",
  title: "Family",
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

const flooding = graphDocument({
  id: "doc-1",
  type: "document",
  slug: "doc-1",
  title: "Doc 1",
  labels: [concept("Q2", 3)],
});

const drought = graphDocument({
  id: "doc-2",
  type: "document",
  slug: "doc-2",
  title: "Doc 2",
  labels: [concept("Q2", 2), concept("Q3", 5)],
});

describe("getFamilyTopics", () => {
  it("counts each document's concept mentions", () => {
    const topics = getFamilyTopics(graphDocument({ children: [flooding, drought] }));
    expect(topics.documents.map((doc) => doc.conceptCounts)).toEqual([{ Q2: 3 }, { Q2: 2, Q3: 5 }]);
  });

  it("sums concept mentions across the family's documents", () => {
    const topics = getFamilyTopics(graphDocument({ children: [flooding, drought] }));
    expect(topics.conceptCounts).toEqual({ Q2: 5, Q3: 5 });
  });

  it("takes the topics from the family's concept trees", () => {
    const concepts = node("concept::Q1", "concept", 0, [node("concept::Q2", "concept", 2)]);
    expect(getFamilyTopics(graphDocument({ taxonomy: [concepts] })).topics).toEqual([concepts]);
  });

  it("leaves out trees that are not concepts", () => {
    const taxonomy = [node("category::Litigation", "category", 1), node("concept::Q1", "concept", 1)];
    expect(getFamilyTopics(graphDocument({ taxonomy })).topics.map((label) => label.id)).toEqual(["concept::Q1"]);
  });

  it("has no topics when the family has no taxonomy", () => {
    expect(getFamilyTopics(graphDocument({})).topics).toEqual([]);
  });
});
