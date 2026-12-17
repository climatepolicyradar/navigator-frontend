import { GetServerSidePropsContext } from "next";

import { LLMS_TXT } from "@/themes/constants/llms";

function LlmsTxt() {}

/**
 * An index that helps AI agents find the right page or data source. It is advisory only;
 * robots.txt is what asks crawlers to stay away.
 *
 * @see https://llmstxt.org
 */
export async function getServerSideProps({ res }: GetServerSidePropsContext) {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.write(LLMS_TXT);
  res.end();

  return {
    props: {},
  };
}

export default LlmsTxt;
