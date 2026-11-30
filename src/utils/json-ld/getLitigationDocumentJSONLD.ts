import { Legislation, WithContext } from "schema-dts";

import { TGraphDocument } from "@/api/documentGraph";
import { familyMetadata, geographies } from "@/utils/documentGraph";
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

export const getLitigationDocumentJSONLD = (document: TGraphDocument, family: TGraphDocument) => {
  const appUrl = getAppUrlForJSONLD();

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

  if (family.attribution?.provider && family.attribution?.url) {
    jsonLd.publisher = {
      "@type": "Organization",
      name: `${family.attribution?.provider}`,
      url: `${family.attribution?.url}`,
    };
  }

  // Case metadata for JSON-LD
  if (familyMetadata(family)?.case_number?.length) {
    jsonLd.legislationIdentifier = familyMetadata(family).case_number;
  }

  // Geography related JSON-LD
  if (geographies(family).length > 0) {
    const spatialCoverage: any[] = []; // TODO: improve typing using schema-dts
    geographies(family).forEach((geo) => {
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
