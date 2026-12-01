import { fetchDocumentGraph } from "@/api/documentGraph";
import { isPrincipal, TGraphDocument, TPrincipal } from "@/types";

const withoutTaxonomy = (document: TGraphDocument): TGraphDocument => ({
  ...document,
  taxonomy: null,
  children: document.children?.map(withoutTaxonomy) ?? null,
});

export const getFamilyData = async (slug: string): Promise<TPrincipal | null> => {
  const family = await fetchDocumentGraph({
    include: ["parents", "parents.children", "children"],
    apiUrl: process.env.CONCEPTS_API_URL,
    taxonomy: [
      "category::Litigation/case_category::*/**",
      "category::Litigation/jurisdiction::*/**",
      "category::Litigation/principal_law::*/**",
      "concept::*/**",
    ],
    slug,
  });

  if (!family || !isPrincipal(family)) return null;
  return { ...family, parents: family.parents.map(withoutTaxonomy) };
};
