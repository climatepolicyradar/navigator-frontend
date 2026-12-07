import { TGraphDocument, TGraphLabel } from "@/types";

import { documentType } from ".";

const entityType = (id: string): TGraphLabel => {
  return { id, type: id.split("::")[0], value: id.split("::")[1], relationship: "entity_type", mention_count: null };
};

const withLabels = (labels: TGraphLabel[]): TGraphDocument => {
  return { labels } as TGraphDocument;
};

describe("documentType", () => {
  it("reads an entity_type label", () => {
    expect(documentType(withLabels([entityType("entity_type::Decision")]))).toBe("Decision");
  });

  it("reads a UN document_type label", () => {
    expect(documentType(withLabels([entityType("document_type::Country Report (CR)")]))).toBe("Country Report (CR)");
  });

  it("skips other label types such as report_type, which repeats the corpus type", () => {
    const labels = [entityType("report_type::Climate council report"), entityType("entity_type::Assessment report")];
    expect(documentType(withLabels(labels))).toBe("Assessment report");
  });

  it("is null when there is no type", () => {
    expect(documentType(withLabels([]))).toBeNull();
  });
});
