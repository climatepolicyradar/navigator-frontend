import { TGraphDocument } from "@/api/documentGraph";
import { TLegalConcepts } from "@/utils/buildConceptHierarchy";

import { IFamilyDocumentTopics } from "../tables/familyDocumentTopics";
import { TThemeCriteria } from "../theme";

export type TFamilyPresentationalData = {
  family: TGraphDocument;
  familyTopics: IFamilyDocumentTopics | null;
  legalConcepts: TLegalConcepts;
  themeCriteria: TThemeCriteria;
};

export type TFamilyPresentationalResponse = {
  data: TFamilyPresentationalData | null;
  errors: Error[];
};
