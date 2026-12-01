import { renderHook } from "@testing-library/react";

import { TGraphDocument, TGraphLabel } from "@/api/documentGraph";
import { DEFAULT_FEATURES } from "@/constants/features";
import { FeaturesContext } from "@/context/FeaturesContext";

import { useFamilyPageHeaderData } from "./useFamilyPageHeaderData";

const label = (id: string, relationship: string, value: string): TGraphLabel => ({ id, value, relationship, mention_count: null });

const familyWith = (labels: TGraphLabel[]): TGraphDocument => ({
  id: "test.family.1.0",
  type: "principal",
  slug: "test-family",
  title: "Test Family",
  description: "Summary",
  published_date: "2020-01-01T00:00:00Z",
  last_updated_date: null,
  source: null,
  variant: null,
  attributes: null,
  attribution: null,
  labels: [label("category::Litigation", "category", "Litigation"), ...labels],
  taxonomy: null,
  events: [],
  parents: [],
  children: [],
});

describe("useFamilyPageHeaderData", () => {
  it("resolves the parent country breadcrumb when the family has a subdivision", () => {
    const family = familyWith([label("country::USA", "geography", "United States"), label("subdivision::US-OR", "geography", "Oregon")]);

    const { result } = renderHook(() => useFamilyPageHeaderData(family), {
      wrapper: ({ children }) => <FeaturesContext.Provider value={{ ...DEFAULT_FEATURES, subdivisions: true }}>{children}</FeaturesContext.Provider>,
    });

    expect(result.current.breadcrumbParentGeography).toEqual({ label: "United States", href: "/geographies/united-states-of-america" });
  });

  it("omits the breadcrumbs when the family has no country", () => {
    const family = familyWith([label("subdivision::US-OR", "geography", "Oregon")]);

    const { result } = renderHook(() => useFamilyPageHeaderData(family));

    expect([result.current.breadcrumbGeography, result.current.breadcrumbParentGeography]).toEqual([null, null]);
  });
});
