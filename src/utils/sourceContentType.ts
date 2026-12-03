import { TGraphSource } from "@/types";

export const sourceContentType = (source: TGraphSource | null): string | null => {
  return (source?.type === "cdn" ? source.source.content_type : source?.content_type) ?? null;
};
