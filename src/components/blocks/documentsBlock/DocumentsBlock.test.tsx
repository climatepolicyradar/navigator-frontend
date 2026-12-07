import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import * as nextRouterMock from "next-router-mock";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";

import { EnvConfigContext } from "@/context/EnvConfig";
import { SearchLevelContext } from "@/context/SearchLevelContext";
import { envConfig } from "@/mocks/envConfig";
import { TGraphDocument, TPrincipal, TSearchQueryGroup } from "@/types";
import { inflateFilters } from "@/utils/filters/deflate";

import { DocumentsBlock } from "./DocumentsBlock";

vi.mock("next/router", () => nextRouterMock);

const graphDocument = (overrides: Partial<TGraphDocument>): TGraphDocument => ({
  id: "",
  type: "document",
  slug: null,
  title: null,
  description: null,
  published_date: null,
  last_updated_date: null,
  source: null,
  variant: null,
  attributes: null,
  attribution: { provider: "CCLW", text: "", image_url: null, url: null },
  labels: [],
  taxonomy: null,
  events: [],
  parents: null,
  children: null,
  ...overrides,
});

const roadmap = graphDocument({
  id: "CCLW.document.1.1",
  slug: "a-roadmap",
  title: "Roadmap for transitioning away from fossil fuels",
  source: {
    type: "cdn",
    url: "https://cdn.example.org/document.pdf",
    source: { type: "external", url: "https://example.org/document.pdf", content_type: "application/pdf" },
  },
});

const family = graphDocument({
  id: "CCLW.family.1.0",
  type: "principal",
  slug: "a-law",
  title: "A law",
  parents: [],
  children: [roadmap],
}) as TPrincipal;

const serpFilters: TSearchQueryGroup = {
  op: "and",
  filters: [
    { field: "labels.value.id", op: "contains", value: "concept::Q1651", checked: true },
    { field: "labels.value.id", op: "contains", value: "country::DEU", checked: true },
    { field: "attributes.published_date", key: "published_date", op: "gte", value: "2021-01-01" },
  ],
};

const renderIn = (search: string) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return render(
    <NuqsTestingAdapter searchParams={search} hasMemory>
      <QueryClientProvider client={queryClient}>
        <EnvConfigContext.Provider value={envConfig}>
          <SearchLevelContext value="principal">
            <DocumentsBlock family={family} getCategoryText={() => "law"} />
          </SearchLevelContext>
        </EnvConfigContext.Provider>
      </QueryClientProvider>
    </NuqsTestingAdapter>
  );
};

describe("DocumentsBlock", () => {
  beforeEach(() => {
    nextRouterMock.default.setCurrentUrl("/search");
  });

  it("carries only the topic filters to the document page", () => {
    const params = new URLSearchParams({ principal_filters: JSON.stringify(serpFilters) });
    renderIn(params.toString());

    const href = screen.getByRole("link", { name: "Document link" }).getAttribute("href");
    const carried = new URLSearchParams(href.split("?")[1] ?? "").get("filters");
    expect(carried).not.toBeNull();

    const filters = inflateFilters(carried);
    expect(filters).toContain("concept::Q1651");
    expect(filters).not.toContain("country::DEU");
    expect(filters).not.toContain("published_date");
  });
});
