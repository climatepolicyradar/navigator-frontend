import { Meta, StoryObj } from "@storybook/nextjs-vite";

import { FiveColumns } from "@/components/atoms/columns/FiveColumns";
import { TGraphAttribution } from "@/types";

import { NoteBlock } from "./NoteBlock";

const meta = {
  title: "Blocks/NoteBlock",
  component: NoteBlock,
  argTypes: {},
  render: ({ ...props }) => (
    <FiveColumns>
      <NoteBlock {...props} />
    </FiveColumns>
  ),
} satisfies Meta<typeof NoteBlock>;
type TStory = StoryObj<typeof NoteBlock>;

export default meta;

export const WithImage: TStory = {
  args: {
    attribution: {
      image_url: "https://cdn.climatepolicyradar.org/corpora/CCLW.corpus.i00000001.n0000/logo.png",
      provider: "CCLW national policies",
      url: null,
      text: '<p>          The summary of this document was written by researchers at the <a href="http://lse.ac.uk/grantham" target="_blank"> Grantham Research Institute </a> .           If you want to use this summary, please check <a href="https://www.lse.ac.uk/granthaminstitute/cclw-terms-and-conditions" target="_blank"> terms of use </a> for citation and licensing of third party data.</p>',
    } as TGraphAttribution,
  },
};

export const WithoutImage: TStory = {
  args: {
    attribution: {
      image_url: null,
      provider: "UNFCCC Submissions",
      url: null,
      text: '<p>This document was downloaded from the <a href="https://unfccc.int/" target="_blank"> UNFCCC website</a>. Please check <a href="https://unfccc.int/this-site/terms-of-use" target="_blank"> terms of use </a> for citation and licensing of third party data.</p>',
    } as TGraphAttribution,
  },
};
