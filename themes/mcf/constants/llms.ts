import { LLMS_BULK_DATA } from "@/constants/llms";

/**
 * The body of this app's /llms.txt. URLs are the production ones in every environment.
 *
 * @see src/pages/llms.txt.ts
 */
export const LLMS_TXT = `# Climate Project Explorer

> A single point of entry for exploring documents from the multilateral climate funds, including project documents and policies. Developed jointly by the funds and powered by Climate Policy Radar.

It covers the Adaptation Fund, the Climate Investment Funds, the Global Environment Facility and the Green Climate Fund.

${LLMS_BULK_DATA}

## Using this site

- [Search](https://climateprojectexplorer.org/search): Search and filter the full text of project documents.
- [Methodology](https://climateprojectexplorer.org/methodology): Which documents are included, and how they are collected and classified.
- [FAQ](https://climateprojectexplorer.org/faq): What the database covers and how to use it.
- [Terms of use](https://climateprojectexplorer.org/terms-of-use): Licence, citation and commercial use.

## Optional

- [About](https://climateprojectexplorer.org/about): The four funds and why they built this platform.
- [Contact](https://climateprojectexplorer.org/contact): How to get in touch with the team.
`;
