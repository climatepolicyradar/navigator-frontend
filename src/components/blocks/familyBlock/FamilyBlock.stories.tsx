import { Meta, StoryObj } from "@storybook/nextjs-vite";

import { COLLECTION_STUB } from "@/stubs/collectionStub";

import { FamilyBlock } from "./FamilyBlock";

const meta = {
  title: "Blocks/FamilyBlock",
  component: FamilyBlock,
  argTypes: {},
} satisfies Meta<typeof FamilyBlock>;
type TStory = StoryObj<typeof FamilyBlock>;

export default meta;

export const Default: TStory = {
  args: {
    family: COLLECTION_STUB.children[0],
  },
};
