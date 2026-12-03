import { TGraphDocument, TGraphLabel, TPrincipal } from "@/types";

import { getFamilyMetadata } from "./getFamilyMetadata";

const label = (relationship: string, id: string): TGraphLabel => {
  return { id, type: id.split("::")[0], value: id.split("::")[1], relationship, mention_count: null };
};

const principal = (overrides: Partial<TGraphDocument>): TPrincipal => {
  return {
    id: "CCLW.family.1.0",
    type: "principal",
    slug: "a-family",
    title: "A family",
    description: null,
    published_date: "2017-08-16T00:00:00Z",
    last_updated_date: null,
    source: null,
    variant: null,
    attributes: null,
    attribution: null,
    labels: [label("geography", "country::TLS")],
    taxonomy: null,
    events: [],
    parents: [],
    children: [],
    ...overrides,
  } as TPrincipal;
};

const unSubmission = (category: string, labels: TGraphLabel[] = []): TPrincipal => {
  return principal({ labels: [label("category", `category::${category}`), label("geography", "country::TLS"), ...labels] });
};

describe("getFamilyMetadata", () => {
  it("returns the same metadata for Global Stocktake as for UN submission", () => {
    const authors = [label("author", "author::Timor-Leste"), label("author_type", "author_type::Party")];
    const stocktakeLabels = getFamilyMetadata(unSubmission("Global Stocktake", authors)).map((item) => item.label);
    expect(stocktakeLabels).toEqual(getFamilyMetadata(unSubmission("UN submission", authors)).map((item) => item.label));
    expect(stocktakeLabels).toEqual(["Year", "Geography", "Type", "Author Type", "Author"]);
  });

  it("omits rows for Global Stocktake fields that have no data", () => {
    const labels = getFamilyMetadata(unSubmission("Global Stocktake")).map((item) => item.label);
    expect(labels).not.toContain("Author");
    expect(labels).not.toContain("Author Type");
  });

  it("gives policies the same metadata as laws", () => {
    const events = [{ timestamp: "2020-03-01T00:00:00Z", value: "Passed/Approved" }];
    const sectors = [label("geography", "country::TLS"), label("sector", "sector::Energy")];
    const policy = principal({ labels: [label("category", "category::Policy"), ...sectors], events });
    const law = principal({ labels: [label("category", "category::Law"), ...sectors], events });
    expect(getFamilyMetadata(policy)).toHaveLength(getFamilyMetadata(law).length);
    expect(getFamilyMetadata(policy).map((item) => item.label)).toEqual(["Year", "Most recent update", "Geography", "Sectors"]);
  });

  it("finds the MCF approval year whatever the event's casing", () => {
    const family = principal({
      labels: [label("category", "category::Multilateral Climate Fund project")],
      events: [{ timestamp: "2024-10-11T00:00:00Z", value: "Project approved" }],
    });
    expect(getFamilyMetadata(family)).toContainEqual({ label: "Approval FY", value: "2024" });
  });
});
