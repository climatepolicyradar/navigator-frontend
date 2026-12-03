import { Meta, StoryObj } from "@storybook/nextjs-vite";

import { TGraphDocument, TPrincipal } from "@/types";

import { DocumentsBlock } from "./DocumentsBlock";

const meta = {
  title: "Blocks/DocumentsBlock",
  component: DocumentsBlock,
  argTypes: {},
} satisfies Meta<typeof DocumentsBlock>;
type TStory = StoryObj<typeof DocumentsBlock>;

export default meta;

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
  attribution: null,
  labels: [],
  taxonomy: null,
  events: [],
  parents: null,
  children: null,
  ...overrides,
});

const decision = graphDocument({
  id: "Sabin.document.3897.3899",
  slug: "texas-v-epa-decision",
  title: "Texas v. EPA - decision",
  description: "Certiorari granted.",
  attributes: { type: "litigation_case_document", action_taken: "Certiorari granted." },
  labels: [{ id: "entity_type::Decision", type: "entity_type", value: "Decision", relationship: "entity_type", mention_count: null }],
  events: [{ timestamp: "2013-10-15T00:00:00Z", value: "Decision" }],
});

const placeholder = graphDocument({ id: "Sabin.document.3897.placeholder" });

const litigationCase = (children: TGraphDocument[]): TPrincipal =>
  graphDocument({
    id: "Sabin.family.3897.0",
    type: "principal",
    slug: "texas-v-epa_d55f",
    title: "Texas v. EPA",
    attributes: { type: "litigation_case", case_number: "12-1269", provider_id: "3897", status: "Certiorari granted." },
    parents: [],
    children,
  }) as TPrincipal;

export const Default: TStory = {
  args: {
    family: litigationCase([decision]),
    getCategoryText: () => "case",
  },
};

export const WithAPlaceholderDocument: TStory = {
  args: {
    ...Default.args,
    family: litigationCase([placeholder]),
  },
};
