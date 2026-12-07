import { TGraphLabel } from "./graph";

export interface ISearchDocument {
  id: string;
  type: "principal";
  slug: string;
  title: string;
  description: string | null;
  published_date: string | null;
  created_at: string | null;
  labels: Omit<TGraphLabel, "mention_count">[];
}

interface IAggregationLabel {
  count: number;
  value: {
    id: string;
    type: string;
    value: string;
  };
}

export interface ISearchDocumentsResponse {
  total_size: number | null;
  page: number;
  page_size: number;
  total_pages: number | null;
  next_page: string | null;
  previous_page: string | null;
  results: ISearchDocument[];
  aggregations?: {
    labels: IAggregationLabel[];
  };
}
