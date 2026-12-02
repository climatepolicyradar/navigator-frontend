import { TLitigationCase, TNestedSearchLabel } from "@/types";

const leafValues = (nodes: TNestedSearchLabel[]): string[] =>
  nodes.flatMap((node) => (node.children.length > 0 ? leafValues(node.children) : [node.value]));

const counted = (nodes: TNestedSearchLabel[]): TNestedSearchLabel[] =>
  nodes.filter((node) => node.count !== 0).map((node) => ({ ...node, children: counted(node.children) }));

export const subtreesOfType = (nodes: TNestedSearchLabel[], type: string): TNestedSearchLabel[] =>
  counted(nodes).flatMap((node) => (node.type === type ? [node] : subtreesOfType(node.children, type)));

export const getCourts = (litigationCase: TLitigationCase): string | null =>
  leafValues(subtreesOfType(litigationCase.taxonomy ?? [], "jurisdiction")).join(", ") || null;

export const getFirstDocumentDate = (litigationCase: TLitigationCase): string =>
  (litigationCase.children ?? [])
    .map((document) => document.events[0]?.timestamp)
    .filter((timestamp): timestamp is string => !!timestamp)
    .sort()[0] ?? "";

export const getEntryCount = (litigationCase: TLitigationCase): number => litigationCase.events.length + (litigationCase.children?.length ?? 0);
