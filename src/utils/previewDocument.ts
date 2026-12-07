import { TPreviewDocument } from "@/hooks/usePDFPreview";
import { TGraphDocument } from "@/types";

export const previewDocument = (document: TGraphDocument): TPreviewDocument | null => {
  return document.source?.type === "cdn" && document.source.url.toLowerCase().endsWith(".pdf")
    ? { id: document.id, title: document.title, url: document.source.url, contentType: document.source.source.content_type }
    : null;
};
