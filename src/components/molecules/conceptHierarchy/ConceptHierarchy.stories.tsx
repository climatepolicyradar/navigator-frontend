import { Meta, StoryObj } from "@storybook/nextjs-vite";

import { TNestedSearchLabel } from "@/types";

import { ConceptHierarchy } from "./ConceptHierarchy";

const meta = {
  title: "Molecules/ConceptHierarchy",
  component: ConceptHierarchy,
  parameters: {},
} satisfies Meta<typeof ConceptHierarchy>;
type TStory = StoryObj<typeof ConceptHierarchy>;

export default meta;

const exampleConceptTree: TNestedSearchLabel = {
  id: "1",
  value: "Concept 1",
  type: "legal_category",
  children: [
    {
      id: "2",
      value: "Concept 1.1",
      type: "legal_category",
      children: [],
    },
    {
      id: "3",
      value: "Concept 1.2",
      type: "legal_category",
      children: [
        {
          id: "4",
          value: "Concept 1.2.1",
          type: "legal_category",
          children: [],
        },
      ],
    },
  ],
};

export const Default: TStory = {
  args: {
    concept: exampleConceptTree,
  },
};
