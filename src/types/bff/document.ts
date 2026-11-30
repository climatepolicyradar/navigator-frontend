import { TGraphDocument } from "@/api/documentGraph";

import { TThemeCriteria } from "../theme";

type TDocumentPresentationalData = {
  document: TGraphDocument;
  family: TGraphDocument;
  themeCriteria: TThemeCriteria;
};

export type TDocumentPresentationalResponse = {
  data: TDocumentPresentationalData | null;
  errors: Error[];
};
