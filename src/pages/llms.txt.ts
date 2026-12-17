import { GetServerSidePropsContext } from "next";

import { LLMS_TXT_BY_THEME } from "@/constants/llms";
import { TTheme } from "@/types";

function LlmsTxt() {}

export async function getServerSideProps({ res }: GetServerSidePropsContext) {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.write(LLMS_TXT_BY_THEME[process.env.THEME as TTheme]);
  res.end();

  return {
    props: {},
  };
}

export default LlmsTxt;
