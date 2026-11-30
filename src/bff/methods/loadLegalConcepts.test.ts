import { describe, expect, it } from "vitest";

import { TGraphDocument, TGraphLabel } from "@/api/documentGraph";
import { taxonomyHandler } from "@/tests/mocks/api/taxonomyHandlers";
import { server } from "@/tests/mocks/server";
import { TNestedSearchLabel } from "@/types";

import { loadLegalConcepts } from "./loadLegalConcepts";

const label = (id: string, relationship: string): TGraphLabel => ({ id, value: null, relationship, mention_count: null });

const caseWith = (id: string, conceptIds: string[]): TGraphDocument => ({
  id,
  type: "principal",
  slug: id,
  title: id,
  description: null,
  published_date: null,
  last_updated_date: null,
  source: null,
  variant: null,
  attributes: null,
  attribution: null,
  labels: [label("category::Litigation", "category"), ...conceptIds.map((conceptId) => label(conceptId, "legal_concept"))],
  events: [],
  parents: null,
  children: null,
});

const node = (id: string, children: TNestedSearchLabel[] = []): TNestedSearchLabel => ({
  id,
  type: id.split("::")[0],
  value: id.split("::")[1],
  children,
});

const courts = node("jurisdiction::Federal Courts", [node("jurisdiction::D. Or."), node("jurisdiction::9th Cir.")]);

describe("loadLegalConcepts", () => {
  it("gives each case only the branches leading to its own concepts, from one taxonomy", async () => {
    server.use(taxonomyHandler({ body: [node("category::Litigation", [courts])] }));

    const result = await loadLegalConcepts([caseWith("case-1", ["jurisdiction::D. Or."]), caseWith("case-2", ["jurisdiction::9th Cir."])]);

    expect([result["case-1"][0].children.map((court) => court.id), result["case-2"][0].children.map((court) => court.id)]).toEqual([
      ["jurisdiction::D. Or."],
      ["jurisdiction::9th Cir."],
    ]);
  });

  it("skips cases that are not litigation", async () => {
    const law = { ...caseWith("law-1", []), labels: [label("category::Law", "category")] };

    expect(await loadLegalConcepts([law])).toEqual({});
  });
});
