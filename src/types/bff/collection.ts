import { TGraphDocument } from "@/api/documentGraph";
import { TLegalConcepts } from "@/utils/buildConceptHierarchy";

type TCollectionPresentationalData = {
  collection: TGraphDocument;
  legalConcepts: TLegalConcepts;
};

export type TCollectionPresentationalResponse = {
  data: TCollectionPresentationalData | null;
  errors: Error[];
};
