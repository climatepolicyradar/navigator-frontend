import { TGraphDocument, TGraphLabel } from "@/api/documentGraph";
import { FAMILY_NEW_STUB } from "@/stubs/familyNewStub";
import { TAttributionCategory } from "@/types";

import { getFamilyMetadata } from "./getFamilyMetadata";

const label = (id: string, relationship: string, value: string): TGraphLabel => ({ id, value, relationship, mention_count: null });

describe("getFamilyMetadata", () => {
  // Mirrors a Global Stocktake principal, which carries the same metadata shape as a UN submission
  const buildFamily = (category: TAttributionCategory, extraLabels: TGraphLabel[]): TGraphDocument => ({
    ...FAMILY_NEW_STUB,
    attributes: null,
    published_date: "2017-08-16T00:00:00Z",
    labels: [label(`category::${category}`, "category", category), label("country::TLS", "geography", "Timor-Leste"), ...extraLabels],
  });

  const authorLabels = [label("author::Timor-Leste", "author", "Timor-Leste"), label("author_type::Party", "author_type", "Party")];

  it("returns the same metadata for Global Stocktake as for UN submission", () => {
    const stocktakeLabels = getFamilyMetadata(buildFamily("Global Stocktake", authorLabels), null, {}).map((item) => item.label);

    expect(stocktakeLabels).toEqual(getFamilyMetadata(buildFamily("UN submission", authorLabels), null, {}).map((item) => item.label));
    expect(stocktakeLabels).toEqual(["Year", "Geography", "Type", "Author Type", "Author"]);
  });

  it("omits rows for Global Stocktake fields that have no data", () => {
    const labels = getFamilyMetadata(buildFamily("Global Stocktake", []), null, {}).map((item) => item.label);

    expect(labels).not.toContain("Author");
    expect(labels).not.toContain("Author Type");
  });
});
