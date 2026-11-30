import { TNestedSearchLabel } from "@/types";

const LEGAL_CONCEPT_TYPES = ["case_category", "jurisdiction", "principal_law"];

export const buildConceptHierarchy = (nodes: TNestedSearchLabel[]): TNestedSearchLabel[] =>
  nodes.flatMap((node) => {
    const children = buildConceptHierarchy(node.children);
    return LEGAL_CONCEPT_TYPES.includes(node.type) ? [{ ...node, children }] : children;
  });

export const flattenConceptHierarchy = (nodes: TNestedSearchLabel[]): TNestedSearchLabel[] =>
  nodes.flatMap((node) => [node, ...flattenConceptHierarchy(node.children)]);

export type TLegalConcepts = Record<string, TNestedSearchLabel[]>;
