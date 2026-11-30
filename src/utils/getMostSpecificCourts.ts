import { TNestedSearchLabel } from "@/types";

export const getMostSpecificCourts = (nodes: TNestedSearchLabel[]): TNestedSearchLabel[] =>
  nodes.flatMap((node) => {
    const deeper = getMostSpecificCourts(node.children);
    if (node.type !== "jurisdiction") return deeper;
    return deeper.length > 0 ? deeper : [node];
  });
