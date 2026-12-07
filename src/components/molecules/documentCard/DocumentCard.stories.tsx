import { Meta, StoryObj } from "@storybook/nextjs-vite";

import { ISearchDocument } from "@/types";

import { DocumentCard } from "./DocumentCard";

const meta = {
  title: "Molecules/DocumentCard",
  component: DocumentCard,
  parameters: { layout: "centered" },
  args: { onClick: () => {} },
} satisfies Meta<typeof DocumentCard>;
type TStory = StoryObj<typeof DocumentCard>;

export default meta;

const baseDocument: ISearchDocument = {
  id: "doc-1",
  title: "National Climate Change Adaptation Strategy",
  description: null,
  labels: [{ id: "cat-1", type: "category", value: "Policy", relationship: "category" }],
  type: "principal",
  slug: "national-climate-change-adaptation-strategy",
  published_date: "2023-06-15",
  created_at: null,
};

export const Default: TStory = {
  args: {
    document: baseDocument,
  },
};

export const WithDescription: TStory = {
  args: {
    document: {
      ...baseDocument,
      description:
        "This strategy outlines the government's approach to managing the impacts of climate change across key sectors including agriculture, water resources, coastal zones, and public health, with a focus on long-term resilience.",
    },
  },
};

export const PrincipalDocument: TStory = {
  args: {
    document: {
      ...baseDocument,
      title: "Climate Change Act <em>2008</em>",
      labels: [
        { id: "cat-1", type: "category", value: "Legislation", relationship: "category" },
        { id: "geo-1", type: "country", value: "United Kingdom", relationship: "geography" },
      ],
      slug: "climate-change-act-2008",
      published_date: "2008-11-26",
    },
  },
};

export const WithGeographies: TStory = {
  args: {
    document: {
      ...baseDocument,
      description: "A multilateral agreement establishing binding emissions targets for signatory nations across multiple continents.",
      labels: [
        { id: "cat-1", type: "category", value: "Agreement", relationship: "category" },
        { id: "geo-1", type: "country", value: "France", relationship: "geography" },
        { id: "geo-2", type: "country", value: "Germany", relationship: "geography" },
        { id: "geo-3", type: "country", value: "Japan", relationship: "geography" },
      ],
      slug: "paris-agreement",
      published_date: "2015-12-12",
    },
  },
};

export const WithAnalytics: TStory = {
  args: {
    document: baseDocument,
    analytics: {
      context: "search-results",
      positionInPage: 3,
      positionInResults: 41,
      resultsTotal: 431,
    },
  },
};

export const NoDate: TStory = {
  args: {
    document: {
      ...baseDocument,
      published_date: null,
    },
  },
};
