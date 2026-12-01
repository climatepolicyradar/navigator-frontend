import { TGraphDocument } from "@/api/documentGraph";
import { IFamilyDocumentTopics } from "@/types";
import { labelName, labels } from "@/utils/documentGraph";

const documentConceptCounts = (doc: TGraphDocument): Record<string, number> =>
  Object.fromEntries(labels(doc, "concept").map((label) => [labelName(label), label.mention_count ?? 0]));

const sumCounts = (counts: Record<string, number>[]): Record<string, number> => {
  const total: Record<string, number> = {};
  counts.forEach((count) => {
    Object.entries(count).forEach(([wikibaseId, mentions]) => {
      total[wikibaseId] = (total[wikibaseId] ?? 0) + mentions;
    });
  });
  return total;
};

export const getFamilyTopics = (family: TGraphDocument): IFamilyDocumentTopics => {
  const children = family.children ?? [];
  const documents = children.map((doc) => ({
    importId: doc.id,
    title: doc.title ?? "",
    slug: doc.slug ?? "",
    conceptCounts: documentConceptCounts(doc),
  }));

  return {
    documents,
    conceptCounts: sumCounts(documents.map((doc) => doc.conceptCounts)),
    topics: (family.taxonomy ?? []).filter((node) => node.type === "concept"),
  };
};
