import { Legislation, WithContext } from "schema-dts";

import { isLitigationCase, TPrincipalDocument } from "@/types";
import { getGeographySlug } from "@/utils/geography";
import { getAppUrlForJSONLD } from "@/utils/json-ld/helpers";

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

export const getLitigationDocumentJSONLD = (document: TPrincipalDocument) => {
  const [family] = document.parents;
  const appUrl = getAppUrlForJSONLD();
  const geographies = family.labels.filter((label) => label.relationship === "geography" && label.type !== "region");
  const caseNumber = isLitigationCase(family) ? family.attributes.case_number : null;

  // Default JSON-LD legislation structure
  const jsonLd: WithContext<Legislation> = {
    "@context": "https://schema.org",
    "@type": "Legislation",
    "@id": `${appUrl}/documents/${document.slug}`,
    url: `${appUrl}/documents/${document.slug}`,
    isAccessibleForFree: true,
    name: `${document.title}`,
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
  if (geographies.length > 0) {
    const spatialCoverage: any[] = []; // TODO: improve typing using schema-dts
    geographies.forEach((geo) => {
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
