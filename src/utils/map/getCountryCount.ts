import { TLabelCategoryValue, TWorldMapCountryData } from "@/types";

export const getCountryCount = (countryData: TWorldMapCountryData, category: TLabelCategoryValue | null): number => {
  if (category !== null) return countryData.counts[category] ?? 0;
  return Object.values(countryData.counts).reduce((total, count) => total + count);
};
