import { describe, expect, it } from "vitest";

import { TGraphDocument, TGraphLabel } from "@/api/documentGraph";

import { category, familyMetadata, geographies, labelType, labelValue, languages, role, themeCriteria } from "./documentGraph";

const label = (id: string, relationship: string, value: string | null = null): TGraphLabel => ({
  id,
  value,
  relationship,
  mention_count: null,
});

const graphDocument = (overrides: Partial<TGraphDocument>): TGraphDocument => ({
  id: "CCLW.family.1.0",
  type: "principal",
  slug: "a-law",
  title: "A law",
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

describe("labels", () => {
  it("takes the type from the id prefix", () => {
    expect(labelType(label("principal_law::United States", "legal_concept"))).toBe("principal_law");
  });

  it("falls back to the id's name when the taxonomy has no value", () => {
    expect(labelValue(label("category::Law", "category"))).toBe("Law");
  });

  it("prefers the taxonomy value", () => {
    expect(labelValue(label("country::USA", "geography", "United States of America"))).toBe("United States of America");
  });
});

describe("document accessors", () => {
  it("reads the category, role and languages", () => {
    const doc = graphDocument({
      labels: [label("category::Law", "category", "Law"), label("role::Main", "role", "Main"), label("language::eng", "language", "eng")],
    });

    expect([category(doc), role(doc), languages(doc)]).toEqual(["Law", "MAIN", ["eng"]]);
  });

  it("leaves regions out of the geographies", () => {
    const doc = graphDocument({
      labels: [label("region::NAC", "geography", "North America"), label("country::USA", "geography", "United States of America")],
    });

    expect(geographies(doc)).toEqual([{ id: "country::USA", type: "country", value: "United States of America" }]);
  });

  it("builds theme criteria from every label id and the category values", () => {
    const doc = graphDocument({ labels: [label("category::Law", "category", "Law"), label("sector::Health", "sector", "Health")] });

    expect(themeCriteria(doc)).toEqual({ categories: ["Law"], labelIds: ["category::Law", "sector::Health"] });
  });
});

describe("metadata", () => {
  it("lists label values under their relationship when it is a metadata key", () => {
    const doc = graphDocument({
      labels: [
        label("sector::Health", "sector", "Health"),
        label("sector::Energy", "sector", "Energy"),
        label("domain::Climate", "domain", "Climate"),
      ],
    });

    expect(familyMetadata(doc)).toEqual({ sector: ["Health", "Energy"] });
  });

  it("maps a litigation case's attributes and legal concepts", () => {
    const doc = graphDocument({
      attributes: { type: "litigation_case", case_number: "CASE-1", provider_id: "6777", status: "Pending" },
      labels: [
        label("category::Litigation", "category", "Litigation"),
        label("status::Principal", "status", "Principal"),
        label("principal_law::CEQA", "legal_concept", "CEQA"),
        label("case_category::Regulatory", "legal_concept", "Regulatory"),
      ],
    });

    expect(familyMetadata(doc)).toEqual({
      status: ["Pending"],
      id: ["6777"],
      case_number: ["CASE-1"],
      concept_preferred_label: ["category/Regulatory", "principal_law/CEQA"],
    });
  });

  it("maps a project's attributes and lets project status replace status", () => {
    const doc = graphDocument({
      attributes: { type: "project", id: "10720", url: "https://www.thegef.org/projects/10720", co_financing_usd: 100, fund_spend_usd: 50 },
      labels: [label("status::Merged", "status", "Merged"), label("project_status::Project Approved", "project_status", "Project Approved")],
    });

    expect(familyMetadata(doc)).toEqual({
      status: ["Project Approved"],
      project_id: ["10720"],
      project_url: ["https://www.thegef.org/projects/10720"],
      project_value_co_financing: ["100"],
      project_value_fund_spend: ["50"],
    });
  });
});
