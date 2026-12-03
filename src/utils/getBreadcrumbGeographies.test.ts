import { getBreadcrumbGeographies } from "./getBreadcrumbGeographies";

describe("getBreadcrumbGeographies", () => {
  it("resolves the parent country breadcrumb when the family has a subdivision", () => {
    const geographies = [
      { id: "country::USA", type: "country", value: "United States" },
      { id: "subdivision::US-OR", type: "subdivision", value: "Oregon" },
    ];
    const result = getBreadcrumbGeographies(geographies, true);
    expect(result.breadcrumbParentGeography).toEqual({ label: "United States", href: "/geographies/united-states-of-america" });
  });

  it("omits the breadcrumbs when the family has no country", () => {
    const result = getBreadcrumbGeographies([{ id: "subdivision::US-OR", type: "subdivision", value: "Oregon" }], true);
    expect(result.breadcrumbGeography).toBeNull();
    expect(result.breadcrumbParentGeography).toBeNull();
  });
});
