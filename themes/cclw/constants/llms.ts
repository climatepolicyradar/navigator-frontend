import { LLMS_BULK_DATA } from "@/constants/llms";

/**
 * The body of this app's /llms.txt. URLs are the production ones in every environment.
 *
 * @see src/pages/llms.txt.ts
 */
export const LLMS_TXT = `# Climate Change Laws of the World

> A database of national-level climate change legislation and policies globally, led by the Grantham Research Institute at LSE and powered by Climate Policy Radar.

It covers climate and climate-related laws, as well as laws and policies promoting low carbon transitions, in areas including energy, transport, land use and climate resilience. It also includes UN submissions.

${LLMS_BULK_DATA}

## Using this site

- [Search](https://climate-laws.org/search): Search and filter the full text of all documents.
- [Methodology](https://climate-laws.org/methodology): Definitions, scope and principles used to collect and categorise laws and policies.
- [Framework laws](https://climate-laws.org/framework-laws): What counts as a climate change framework law.
- [FAQ](https://climate-laws.org/faq): What the database covers and how to use it.
- [Terms of use](https://climate-laws.org/terms-of-use): Licence, citation, commercial use and third-party data sources.

## Optional

- [About](https://climate-laws.org/about): The database's history and partners, and how to contribute.
- [Contact](https://climate-laws.org/contact): How to get in touch with the team.
`;
