import { describe, expect, it } from "vitest";

import { TGraphDocument, TGraphSource } from "@/types";

import { previewDocument } from "./previewDocument";

const original: TGraphSource = { type: "external", url: "https://example.org/decree.docx", content_type: null };

const graphDocument = (source: TGraphSource | null): TGraphDocument => ({
  id: "CCLW.executive.10519.5441",
  type: "document",
  slug: "decree-719-a",
  title: "Decree 719-A",
  description: null,
  published_date: null,
  last_updated_date: null,
  source,
  variant: null,
  attributes: null,
  attribution: null,
  labels: [],
  taxonomy: null,
  events: [],
  parents: null,
  children: null,
});

describe("previewDocument", () => {
  it("previews a PDF CDN copy", () => {
    const url = "https://cdn.climatepolicyradar.org/navigator/ARM/2021/decree.PDF";
    expect(previewDocument(graphDocument({ type: "cdn", url, source: original }))).toEqual({
      id: "CCLW.executive.10519.5441",
      title: "Decree 719-A",
      url,
      contentType: null,
    });
  });

  it("offers no preview when the CDN copy is not a PDF", () => {
    const url = "https://cdn.climatepolicyradar.org/navigator/ARM/2021/decree.docx";
    expect(previewDocument(graphDocument({ type: "cdn", url, source: original }))).toBeNull();
  });

  it("offers no preview when there is no CDN copy", () => {
    expect(previewDocument(graphDocument(original))).toBeNull();
  });
});
