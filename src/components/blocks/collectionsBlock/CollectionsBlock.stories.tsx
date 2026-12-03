import { Meta, StoryObj } from "@storybook/nextjs-vite";

import { FiveColumns } from "@/components/atoms/columns/FiveColumns";
import { TGraphDocument, TPrincipal } from "@/types";

import { CollectionsBlock } from "./CollectionsBlock";

const meta = {
  title: "Blocks/CollectionsBlock",
  component: CollectionsBlock,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    family: { control: false },
  },
  render: ({ ...props }) => (
    <FiveColumns>
      <CollectionsBlock {...props} />
    </FiveColumns>
  ),
} satisfies Meta<typeof CollectionsBlock>;
type TStory = StoryObj<typeof CollectionsBlock>;

export default meta;

const graphDocument = (id: string, title: string, overrides: Partial<TGraphDocument> = {}): TGraphDocument =>
  ({ id, title, slug: id, description: null, children: null, ...overrides }) as TGraphDocument;

const FAMILY = graphDocument("ukraine-nationally-determined-contribution-ndc3-0", "Ukraine Nationally Determined Contribution. NDC3.0");

const COLLECTION_NDCS = graphDocument("UNFCCC.collection.510.0", "Ukraine's Nationally Determined Contributions", {
  description: "Nationally Determined Contributions submitted by Ukraine to the UNFCCC.",
  children: [
    graphDocument(
      "ukraine-nationally-determined-contribution-ndc1-updated-submission",
      "Ukraine Nationally Determined Contribution. NDC1 (Updated submission)"
    ),
    graphDocument("ukraine-nationally-determined-contribution-ndc1-archived", "Ukraine Nationally Determined Contribution. NDC1 (Archived)"),
    FAMILY,
  ],
});

const COLLECTION_REPORTS = graphDocument("UNFCCC.collection.511.0", "Ukraine's Biennial Transparency Reports", {
  children: [graphDocument("ukraine-biennial-transparency-report-btr1", "Ukraine Biennial Transparency Report. BTR1"), FAMILY],
});

const COLLECTION_ONE_DOCUMENT = graphDocument("UNFCCC.collection.512.0", "Ukraine's Long-Term Strategies", { children: [FAMILY] });

const familyIn = (collections: TGraphDocument[]): TPrincipal => ({ ...FAMILY, parents: collections }) as TPrincipal;

export const Collection: TStory = {
  args: {
    family: familyIn([COLLECTION_NDCS]),
  },
};

export const Collections: TStory = {
  args: {
    family: familyIn([COLLECTION_NDCS, COLLECTION_REPORTS]),
  },
};

export const CollectionWithOneDocument: TStory = {
  args: {
    family: familyIn([COLLECTION_ONE_DOCUMENT]),
  },
};
