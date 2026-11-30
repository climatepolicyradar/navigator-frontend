import { Legislation, WithContext } from "schema-dts";

import { TGraphDocument } from "@/api/documentGraph";
import { flattenConceptHierarchy, TLegalConcepts } from "@/utils/buildConceptHierarchy";
import { familyMetadata, geographies } from "@/utils/documentGraph";
import { getGeographySlug } from "@/utils/geography";
import { getAppUrlForJSONLD } from "@/utils/json-ld/helpers";

/**
 * Generates JSON-LD structured data for a litigation case.
 * @param familyCase - The family case data.
 * @param countries - List of countries for geography mapping.
 * @param subdivisions - List of subdivisions for geography mapping.
 * @returns JSON-LD object for the litigation case.
 */

/*
 * IMPORTANT READING: https://schema.org/Legislation
 * We've taken the schema for legislation as a base for litigation cases.
 * This is because litigation cases are often treated as legal documents and can be structured similarly.
 * The schema can be validated here: https://validator.schema.org/
 */

export const getLitigationCaseJSONLD = (familyCase: TGraphDocument, legalConcepts: TLegalConcepts) => {
  const concepts = flattenConceptHierarchy(legalConcepts[familyCase.id] ?? []);
  const appUrl = getAppUrlForJSONLD();

  // Default JSON-LD legislation structure
  const jsonLd: WithContext<Legislation> = {
    "@context": "https://schema.org",
    "@type": "Legislation",
    "@id": `${appUrl}/document/${familyCase.slug}`,
    url: `${appUrl}/document/${familyCase.slug}`,
    isAccessibleForFree: true,
    name: `${familyCase.title}`,
    description: `${familyCase.description}`,
    dateCreated: `${familyCase.published_date}`,
    dateModified: `${familyCase.last_updated_date}`,
  };

  if (familyCase.attribution?.provider && familyCase.attribution?.url) {
    jsonLd.publisher = {
      "@type": "Organization",
      name: `${familyCase.attribution?.provider}`,
      url: `${familyCase.attribution?.url}`,
    };
  }

  // Case metadata for JSON-LD
  if (familyMetadata(familyCase)?.case_number?.length) {
    jsonLd.legislationIdentifier = familyMetadata(familyCase).case_number;
  }

  // Geography related JSON-LD
  if (geographies(familyCase).length > 0) {
    const spatialCoverage: any[] = []; // TODO: improve typing using schema-dts
    geographies(familyCase).forEach((geo) => {
      const slug = getGeographySlug(geo);
      if (!slug) return;

      spatialCoverage.push({
        "@type": "Place",
        name: geo.value,
        url: `${appUrl}/geographies/${slug}`,
      });
    });
    if (spatialCoverage.length > 0) {
      jsonLd.spatialCoverage = spatialCoverage;
    }
  }

  // Translating concepts into JSON-LD attributes
  if (concepts.length > 0) {
    // Add any concepts of principal laws as keywords
    const keywords = concepts.filter((concept) => concept.type === "principal_law");
    jsonLd.keywords = keywords.map((keyword) => keyword.value);

    // Add legal entities as jurisdictions
    const jurisdictions = concepts.filter((concept) => concept.type === "jurisdiction");
    if (jurisdictions.length > 0) {
      jsonLd.jurisdiction = jurisdictions.map((jurisdiction) => ({
        "@type": "AdministrativeArea",
        name: jurisdiction.value,
      }));
    }

    // Add legal categories as about
    const legalCategories = concepts.filter((concept) => concept.type === "case_category");
    if (legalCategories.length > 0) {
      jsonLd.about = legalCategories.map((category) => ({
        "@type": "Thing",
        name: category.value,
      }));
    }
  }

  // Documents as work examples
  if ((familyCase.children ?? []).length > 0) {
    jsonLd.workExample = (familyCase.children ?? []).map((doc) => ({
      "@type": "Legislation",
      "@id": `${appUrl}/documents/${doc.slug}`,
      url: `${appUrl}/documents/${doc.slug}`,
      isAccessibleForFree: true,
      name: doc.title,
      description: doc.description || "",
      legislationDate: doc.events[0]?.timestamp ?? undefined,
    }));
  }

  return jsonLd;
};
