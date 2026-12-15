import { useContext } from "react";

import { configureDocumentsFilters, PRINCIPAL_DOCUMENTS_FILTER } from "@/api/search";
import { INSTRUCTIONS } from "@/cclw/constants/instructions";
import { FeaturesContext } from "@/context/FeaturesContext";
import { useTaxonomy } from "@/hooks/useTaxonomy";
import { TNestedSearchLabel } from "@/types";

const CATEGORY_LABEL_PATTERN = "category::*";

const getFamilyTotals = (categories: TNestedSearchLabel[]) => {
  const countOf = (id: string) => categories.find((category) => category.id === id)?.count ?? 0;

  return {
    laws: countOf("category::Law"),
    policies: countOf("category::Policy"),
    unfccc: countOf("category::UN submission"),
    reports: countOf("category::Report"),
  };
};

const Instructions = () => {
  const features = useContext(FeaturesContext);
  const { labels: categories } = useTaxonomy({
    patterns: [CATEGORY_LABEL_PATTERN],
    filters: configureDocumentsFilters({ op: "and", filters: [PRINCIPAL_DOCUMENTS_FILTER] }, undefined, features),
  });

  const totalFamilies = getFamilyTotals(categories);

  return (
    <div className="xl:max-w-[880px] mx-auto relative">
      <div className="grid sm:grid-cols-1 md:grid-cols-3 gap-4">
        {INSTRUCTIONS(totalFamilies).map((instruction, index) => (
          <div key={index} className="p-3 flex gap-4 items-center bg-cclw-light rounded-lg text-sm" data-cy={instruction.cy}>
            <div className="flex items-center justify-center">{instruction.icon}</div>
            <div>{instruction.content}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
export default Instructions;
