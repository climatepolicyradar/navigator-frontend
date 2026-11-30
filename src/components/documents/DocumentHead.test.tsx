import { screen } from "@testing-library/react";

import { TGraphDocument, TGraphLabel } from "@/api/documentGraph";
import { renderWithAppContext } from "@/mocks/renderWithAppContext";
import { FAMILY_NEW_STUB } from "@/stubs/familyNewStub";

import { DocumentHead } from "./DocumentHead";

const document = {
  ...FAMILY_NEW_STUB.children[0],
  labels: [{ id: "role::Main", value: "Main", relationship: "role", mention_count: null } as TGraphLabel],
};

const geography = (id: string, value: string): TGraphLabel => ({ id, value, relationship: "geography", mention_count: null });

const familyWithGeographies = (geographies: TGraphLabel[]): TGraphDocument => ({
  ...FAMILY_NEW_STUB,
  labels: [...FAMILY_NEW_STUB.labels.filter((label) => label.relationship !== "geography"), ...geographies],
});

const renderDocumentHead = (family: TGraphDocument) =>
  renderWithAppContext(DocumentHead, {
    pageProps: {
      document,
      family,
      handleViewOtherDocsClick: () => {},
      handleViewSourceClick: () => {},
    },
  });

describe("DocumentHead", () => {
  it("renders without a geography breadcrumb when the family has no geographies", () => {
    const { container } = renderDocumentHead(familyWithGeographies([]));

    expect(screen.getByRole("heading", { level: 1, name: document.title })).toBeDefined();
    expect(container.querySelector('a[href^="/geographies"]')).toBeNull();
  });

  it("renders a geography breadcrumb when the family has exactly one geography", () => {
    const { container } = renderDocumentHead(familyWithGeographies([geography("country::USA", "United States of America")]));

    const link = container.querySelector('a[href="/geographies/united-states-of-america"]');
    expect(link?.textContent).toContain("United States of America");
  });

  it("renders only the country breadcrumb when the family has a country and a subdivision", () => {
    const { container } = renderDocumentHead(
      familyWithGeographies([geography("country::USA", "United States of America"), geography("subdivision::US-OR", "Oregon")])
    );

    expect(container.querySelector('a[href="/geographies/united-states-of-america"]')).not.toBeNull();
    expect(container.querySelector('a[href="/geographies/us-or"]')).toBeNull();
  });
});
