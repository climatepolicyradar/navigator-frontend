import { screen } from "@testing-library/react";

import { renderWithAppContext } from "@/mocks/renderWithAppContext";
import { TGraphDocument, TGraphLabel, TPrincipalDocument } from "@/types";

import { DocumentHead } from "./DocumentHead";

const country: TGraphLabel = {
  id: "country::USA",
  type: "country",
  value: "United States of America",
  relationship: "geography",
  mention_count: null,
};
const subdivision: TGraphLabel = { id: "subdivision::US-OR", type: "subdivision", value: "Oregon", relationship: "geography", mention_count: null };
const region: TGraphLabel = { id: "region::NAC", type: "region", value: "North America", relationship: "geography", mention_count: null };

const graphDocument = (overrides: Partial<TGraphDocument>): TGraphDocument => ({
  id: "CCLW.document.1.1",
  type: "document",
  slug: "main-document",
  title: "Law for the expansion of renewable energies",
  description: null,
  published_date: null,
  last_updated_date: null,
  source: null,
  variant: null,
  attributes: null,
  attribution: null,
  labels: [],
  taxonomy: null,
  events: [],
  parents: null,
  children: null,
  ...overrides,
});

const principalDocument = (familyLabels: TGraphLabel[], children: TGraphDocument[] = []): TPrincipalDocument => {
  const family = graphDocument({ id: "CCLW.family.1.0", type: "principal", slug: "a-family", title: "A family", labels: familyLabels, children });
  return graphDocument({ parents: [family] }) as TPrincipalDocument;
};

const renderDocumentHead = (document: TPrincipalDocument) =>
  renderWithAppContext(DocumentHead, {
    pageProps: {
      document,
      handleViewOtherDocsClick: () => {},
      handleViewSourceClick: () => {},
    },
  });

describe("DocumentHead", () => {
  it("renders without a geography breadcrumb when the family has no geographies", () => {
    const { container } = renderDocumentHead(principalDocument([]));
    expect(screen.getByRole("heading", { level: 1, name: "Law for the expansion of renewable energies" })).toBeDefined();
    expect(container.querySelector('a[href^="/geographies"]')).toBeNull();
  });

  it("renders a geography breadcrumb for the family's country, ignoring regions", () => {
    const { container } = renderDocumentHead(principalDocument([region, country]));
    const link = container.querySelector('a[href="/geographies/united-states-of-america"]');
    expect(link).not.toBeNull();
    expect(link.textContent).toContain("United States of America");
    expect(container.querySelector('a[href^="/geographies/north-america"]')).toBeNull();
  });

  it("renders only the country breadcrumb when the family has a country and a subdivision", () => {
    const { container } = renderDocumentHead(principalDocument([country, subdivision]));
    expect(container.querySelector('a[href="/geographies/united-states-of-america"]')).not.toBeNull();
    expect(container.querySelector('a[href="/geographies/us-or"]')).toBeNull();
  });

  it("counts the family's documents in the other documents button", () => {
    const children = [graphDocument({}), graphDocument({ id: "CCLW.document.1.2" }), graphDocument({ id: "CCLW.document.1.3" })];
    renderDocumentHead(principalDocument([], children));
    expect(screen.getByRole("button", { name: "Other documents in this entry (3)" })).toBeDefined();
  });
});
