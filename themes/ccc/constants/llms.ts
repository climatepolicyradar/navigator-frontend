import { LLMS_BULK_DATA } from "@/constants/llms";

/**
 * The body of this app's /llms.txt. URLs are the production ones in every environment.
 *
 * @see src/pages/llms.txt.ts
 */
export const LLMS_TXT = `# The Climate Litigation Database

> A database of climate change litigation worldwide, from the Sabin Center for Climate Change Law at Columbia Law School. Developed in partnership with Climate Policy Radar.

It brings together the Sabin Center's previously separate U.S. and Global databases of cases that address climate change law, policy or science.

${LLMS_BULK_DATA}

## Using this site

- [Search](https://www.climatecasechart.com/search): Search and filter cases and their documents.
- [Methodology](https://www.climatecasechart.com/methodology): What counts as a climate case, how cases are organised, where they come from and the database's limits.
- [FAQ](https://www.climatecasechart.com/faq): How to use the database and how to cite it.
- [Terms of use](https://www.climatecasechart.com/terms-of-use): Licence, attribution and commercial use.

## Optional

- [About](https://www.climatecasechart.com/about): The Sabin Center, the litigation newsletter and the peer review network.
- [Contact](https://www.climatecasechart.com/contact): How to get in touch with the team.
`;
