import { TGraphDocument } from "@/api/documentGraph";
import { isPdf, role } from "@/utils/documentGraph";

// Please do not delete this file as it contains some important business logic around determining main documents
export const getMainDocuments = (documents: TGraphDocument[]): [TGraphDocument[], TGraphDocument[]] => {
  let mainDocuments: TGraphDocument[] = [];
  let otherDocuments: TGraphDocument[] = [];

  mainDocuments = documents.filter((doc) => role(doc).toLowerCase().includes("main"));

  if (mainDocuments.length > 1) {
    mainDocuments = mainDocuments.filter((doc) => !doc.variant?.toLowerCase().includes("translation"));
  }

  if (mainDocuments.length > 1) {
    mainDocuments = mainDocuments.filter(isPdf);
  }

  otherDocuments = documents.filter((doc) => !mainDocuments.includes(doc));

  return [mainDocuments, otherDocuments];
};
