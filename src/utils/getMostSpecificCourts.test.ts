import { describe, expect, it } from "vitest";

import { TNestedSearchLabel } from "@/types";

import { getMostSpecificCourts } from "./getMostSpecificCourts";

const node = (id: string, children: TNestedSearchLabel[] = []): TNestedSearchLabel => ({
  id,
  type: id.split("::")[0],
  value: id.split("::")[1],
  children,
});

describe("getMostSpecificCourts", () => {
  it("returns the deepest court in each branch", () => {
    const tree = [node("jurisdiction::Federal Courts", [node("jurisdiction::D.D.C."), node("jurisdiction::D. Or.")])];

    expect(getMostSpecificCourts(tree).map((court) => court.value)).toEqual(["D.D.C.", "D. Or."]);
  });

  it("ignores concepts that are not courts", () => {
    expect(getMostSpecificCourts([node("case_category::Regulatory")])).toEqual([]);
  });

  it("returns a court with no deeper courts", () => {
    expect(getMostSpecificCourts([node("jurisdiction::Federal Courts")]).map((court) => court.value)).toEqual(["Federal Courts"]);
  });
});
