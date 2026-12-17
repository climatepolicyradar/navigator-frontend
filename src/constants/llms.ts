import { TTheme } from "@/types";

const BULK_DATA = `## Bulk data

For large-scale use, please use this dataset rather than crawling this site.

- [Document text dataset](https://huggingface.co/datasets/ClimatePolicyRadar/all-document-text-data): Document text published by Climate Policy Radar. Requires a Hugging Face login.`;

/**
 * The body of each app's /llms.txt: an index that helps AI agents find the right page or
 * data source. It is advisory only; robots.txt is what asks crawlers to stay away.
 *
 * URLs are the production ones in every environment.
 *
 * @see https://llmstxt.org
 */
export const LLMS_TXT_BY_THEME: Record<TTheme, string> = {
  cpr: `# Climate Policy Radar

> A searchable database of climate and nature laws, policies, reports, UN submissions and multilateral climate fund projects from around the world. Run by Climate Policy Radar, a non-profit organisation.

Documents can be searched by their full text, including English translations of documents in other languages.

${BULK_DATA}

## Using this site

- [Search](https://app.climatepolicyradar.org/search): Search and filter the full text of all documents.
- [FAQ](https://app.climatepolicyradar.org/faq): What the database covers, how to use it and how to cite it.
- [Terms of use](https://app.climatepolicyradar.org/terms-of-use): Licence, attribution, commercial use and third-party data sources.

## Collections

- [Rio Policy Radar](https://app.climatepolicyradar.org/rio-submissions): National submissions to the three Rio Conventions on climate, nature and land.
- [Nature Policy Library](https://app.climatepolicyradar.org/nature): National laws and policies on nature and biodiversity.
- [Subnational Policy Library](https://app.climatepolicyradar.org/subnational): Climate laws, plans and policies from states and regions.
- [Climate Council Report Library](https://app.climatepolicyradar.org/iccn): Reports from national climate councils.
- [Global Stocktake](https://app.climatepolicyradar.org/gst1): Submissions to the first UNFCCC Global Stocktake.
- [POWER Library](https://app.climatepolicyradar.org/offshorewind): Policies, strategies and research on offshore wind, curated by Ocean Energy Pathway.

## Related databases

- [Climate Change Laws of the World](https://climate-laws.org): National climate laws and policies, led by the Grantham Research Institute at LSE.
- [The Climate Litigation Database](https://www.climatecasechart.com): Climate change court cases, from the Sabin Center for Climate Change Law.
- [Climate Project Explorer](https://climateprojectexplorer.org): Projects and documents from the multilateral climate funds.

## Optional

- [About Climate Policy Radar](https://www.climatepolicyradar.org): The organisation and its work.
`,
  cclw: `# Climate Change Laws of the World

> A database of national-level climate change legislation and policies globally, led by the Grantham Research Institute at LSE and powered by Climate Policy Radar.

It covers climate and climate-related laws, as well as laws and policies promoting low carbon transitions, in areas including energy, transport, land use and climate resilience. It also includes UN submissions.

${BULK_DATA}

## Using this site

- [Search](https://climate-laws.org/search): Search and filter the full text of all documents.
- [Methodology](https://climate-laws.org/methodology): Definitions, scope and principles used to collect and categorise laws and policies.
- [Framework laws](https://climate-laws.org/framework-laws): What counts as a climate change framework law.
- [FAQ](https://climate-laws.org/faq): What the database covers and how to use it.
- [Terms of use](https://climate-laws.org/terms-of-use): Licence, citation, commercial use and third-party data sources.

## Optional

- [About](https://climate-laws.org/about): The database's history and partners, and how to contribute.
- [Contact](https://climate-laws.org/contact): How to get in touch with the team.
`,
  ccc: `# The Climate Litigation Database

> A database of climate change litigation worldwide, from the Sabin Center for Climate Change Law at Columbia Law School. Developed in partnership with Climate Policy Radar.

It brings together the Sabin Center's previously separate U.S. and Global databases of cases that address climate change law, policy or science.

${BULK_DATA}

## Using this site

- [Search](https://www.climatecasechart.com/search): Search and filter cases and their documents.
- [Methodology](https://www.climatecasechart.com/methodology): What counts as a climate case, how cases are organised, where they come from and the database's limits.
- [FAQ](https://www.climatecasechart.com/faq): How to use the database and how to cite it.
- [Terms of use](https://www.climatecasechart.com/terms-of-use): Licence, attribution and commercial use.

## Optional

- [About](https://www.climatecasechart.com/about): The Sabin Center, the litigation newsletter and the peer review network.
- [Contact](https://www.climatecasechart.com/contact): How to get in touch with the team.
`,
  mcf: `# Climate Project Explorer

> A single point of entry for exploring documents from the multilateral climate funds, including project documents and policies. Developed jointly by the funds and powered by Climate Policy Radar.

It covers the Adaptation Fund, the Climate Investment Funds, the Global Environment Facility and the Green Climate Fund.

${BULK_DATA}

## Using this site

- [Search](https://climateprojectexplorer.org/search): Search and filter the full text of project documents.
- [Methodology](https://climateprojectexplorer.org/methodology): Which documents are included, and how they are collected and classified.
- [FAQ](https://climateprojectexplorer.org/faq): What the database covers and how to use it.
- [Terms of use](https://climateprojectexplorer.org/terms-of-use): Licence, citation and commercial use.

## Optional

- [About](https://climateprojectexplorer.org/about): The four funds and why they built this platform.
- [Contact](https://climateprojectexplorer.org/contact): How to get in touch with the team.
`,
};
