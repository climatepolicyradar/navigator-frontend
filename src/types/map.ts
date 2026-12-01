import { TNestedSearchLabel } from "./search/labels";
import { TLabelCategoryValue } from "./themeConfig";

export type TMapPoint = [number, number];

export type TMapPopover = {
  coords: TMapPoint;
  countryId: string;
  countryName?: string;
};

export type TWorldMapCountryData = {
  label: TNestedSearchLabel;
  counts: Partial<Record<TLabelCategoryValue, number>>;
  coords: TMapPoint;
};

export type TWorldMapData = {
  countries: Record<string, TWorldMapCountryData>;
  loaded: boolean;
  error: boolean;
};
