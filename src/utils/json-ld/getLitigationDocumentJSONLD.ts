import { Legislation, WithContext } from "schema-dts";

import { DEFAULT_DOCUMENT_TITLE } from "@/constants/document";
import { isLitigationCase, TChildDocument } from "@/types";
import { getGeographySlug } from "@/utils/geography";
import { getAppUrlForJSONLD } from "@/utils/json-ld/helpers";
import { geographies } from "@/utils/labels";

/**
 * Generates JSON-LD structured data for a litigation collection.
 * @param collection - The case collection data.
 * @returns JSON-LD object for the litigation collection.
 */

/*
 * IMPORTANT READING: https://schema.org/Legislation
 * We've taken the schema for legislation as a base for litigation documents.
 * This is because litigation documents are legal documents and can be structured similarly
 * The schema can be validated here: https://validator.schema.org/
 */

export const getLitigationDocumentJSONLD = (document: TChildDocument) => {
  const [family] = document.parents;
  const appUrl = getAppUrlForJSONLD();
  const geographyLabels = geographies(family);
  const caseNumber = isLitigationCase(family) ? family.attributes.case_number : null;

  // Default JSON-LD legislation structure
  const jsonLd: WithContext<Legislation> = {
    "@context": "https://schema.org",
    "@type": "Legislation",
    "@id": `${appUrl}/documents/${document.slug}`,
    url: `${appUrl}/documents/${document.slug}`,
    isAccessibleForFree: true,
    name: document.title || DEFAULT_DOCUMENT_TITLE,
    // Work example of parent case
    exampleOfWork: {
      "@type": "Legislation",
      "@id": `${appUrl}/document/${family.slug}`,
      url: `${appUrl}/document/${family.slug}`,
      isAccessibleForFree: true,
      name: `${family.title}`,
      description: `${family.description}`,
      dateCreated: `${family.published_date}`,
      dateModified: `${family.last_updated_date}`,
    },
  };

  if (family.attribution?.provider && family.attribution.url) {
    jsonLd.publisher = {
      "@type": "Organization",
      name: `${family.attribution.provider}`,
      url: `${family.attribution.url}`,
    };
  }

  // Case metadata for JSON-LD
  if (caseNumber) {
    jsonLd.legislationIdentifier = [caseNumber];
  }

  // Geography related JSON-LD
  if (geographyLabels.length > 0) {
    const spatialCoverage: any[] = []; // TODO: improve typing using schema-dts
    geographyLabels.forEach((geo) => {
      const slug = getGeographySlug(geo);
      if (!slug) return;

      spatialCoverage.push({
        "@type": "Place",
        name: geo.value,
        url: `${appUrl}/geographies/${slug}`,
      });
      // TODO add subdivisions once document page references them
    });
    if (spatialCoverage.length > 0) {
      jsonLd.spatialCoverage = spatialCoverage;
    }
  }

  return jsonLd;
};
