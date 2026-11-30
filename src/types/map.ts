import { TNestedSearchLabel } from "./search/labels";
import { TLabelCategoryValue } from "./themeConfig";

export type TWorldMapCountryData = {
  label: TNestedSearchLabel;
  counts: Partial<Record<TLabelCategoryValue, number>>;
};

export type TWorldMapData = {
  countries: Record<string, TWorldMapCountryData>;
  loaded: boolean;
}