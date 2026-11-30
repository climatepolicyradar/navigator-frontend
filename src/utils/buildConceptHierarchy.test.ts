import { describe, expect, it } from "vitest";

import { TNestedSearchLabel } from "@/types";

import { buildConceptHierarchy, flattenConceptHierarchy } from "./buildConceptHierarchy";

const node = (id: string, children: TNestedSearchLabel[] = []): TNestedSearchLabel => ({
  id,
  type: id.split("::")[0],
  value: id.split("::")[1],
  children,
});

describe("buildConceptHierarchy", () => {
  it("lifts legal concepts out from under non-legal ancestors", () => {
    const tree = [node("category::Litigation", [node("principal_law::United States", [node("principal_law::CEQA")])])];

    expect(buildConceptHierarchy(tree).map((concept) => concept.id)).toEqual(["principal_law::United States"]);
  });

  it("keeps the nesting between legal concepts", () => {
    const tree = [node("jurisdiction::Federal Courts", [node("jurisdiction::D. Or.")])];

    expect(buildConceptHierarchy(tree)[0].children.map((concept) => concept.id)).toEqual(["jurisdiction::D. Or."]);
  });

  it("flattens a hierarchy into every node", () => {
    const tree = buildConceptHierarchy([node("jurisdiction::Federal Courts", [node("jurisdiction::D. Or.")])]);

    expect(flattenConceptHierarchy(tree).map((concept) => concept.id)).toEqual(["jurisdiction::Federal Courts", "jurisdiction::D. Or."]);
  });
});
