import { TSingularAndPlural } from "./display";

export const THEMES = ["cpr", "cclw", "mcf", "ccc"] as const;

export type TTheme = (typeof THEMES)[number];

type TPassageBlockCoords = [number, number];

export type TPassage = {
  block_id_sort_key?: number;
  concepts?: any[];
  text_block_coords: TPassageBlockCoords[];
  text_block_id: string;
  text_block_page: number;
  text: string;
};

export type GeographyTypeV2 = "region" | "country" | "subdivision";

export type TGeographyStatistics = {
  name: string;
  legislative_process: string;
  federal: boolean;
  federal_details: string;
  political_groups: string;
  global_emissions_percent: string;
  climate_risk_index: string;
  worldbank_income_group: string;
  visibility_status: string;
};

export type TCountryOption = {
  // The country's ISO 3166-1 alpha-3 code when from the taxonomy (e.g. "AUS"), or its /config id
  id: string;
  slug: string;
  display_value: string;
};

export type TCorpusTypeSubCategory = "AF" | "CIF" | "GCF" | "GEF" | "Laws and Policies" | "Intl. agreements" | "Litigation" | "Reports";

export type TAttributionCategory =
  | "Global Stocktake"
  | "Law"
  | "Litigation"
  | "Multilateral Climate Fund project"
  | "Policy"
  | "Report"
  | "UN submission";

export type TLatestItem = {
  title: string;
  date: string;
  slug: string;
  url: string;
};

export type TLoadingStatus = "idle" | "loading" | "success" | "error";

type TCorpusWithStats = {
  corpus_import_id: string;
  title: string;
  description: string;
  image_url: string;
  text: string;
  organisation_name: string;
  organisation_id: number;
  total: number;
  count_by_category: {
    [key: string]: number;
  };
};

type TCorpusType = {
  corpus_type_name: string;
  corpus_type_description: string;
  taxonomy: {
    [key: string]: {
      allow_any: boolean;
      allow_blanks: boolean;
      allowed_values: string[];
    };
  };
  corpora: TCorpusWithStats[];
};

interface IDictionary<T> {
  [Key: string]: T;
}

export type TCorpusTypeDictionary = IDictionary<TCorpusType>;

export type TCategorySummary = {
  id: string;
  count: number;
  families: TFamilySummary[];
  title: string;
  singularAndPlural: TSingularAndPlural;
};

export type TFamilySummary = {
  href: string;
  metadata: string[];
  title: string;
};
