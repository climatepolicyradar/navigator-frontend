import { LucideInfo } from "lucide-react";
import { useContext, useMemo, useState } from "react";

import { CaseEventsTable, DocumentsTable } from "@/components/documentTables/DocumentTables";
import { DocumentDrawer } from "@/components/drawers/documentDrawer/DocumentDrawer";
import { Section } from "@/components/molecules/section/Section";
import { TCategoryDictionaryKey } from "@/constants/text";
import { SearchLevelContext } from "@/context/SearchLevelContext";
import { useNestedSearchLevel, useSearchLevelValues } from "@/hooks/useSearchLevel";
import { isLitigationCase, TGraphDocument, TPrincipal } from "@/types";
import { conceptFiltersOnly, flattenLevelToBaseQuery, seedPassageLevel } from "@/utils/search/searchLevels";

interface IProps {
  family: TPrincipal;
  getCategoryText: (textKey: TCategoryDictionaryKey) => string;
}

export const DocumentsBlock = ({ family, getCategoryText }: IProps) => {
  // Ensure we have the latest search controls when opening the drawer
  const enclosingLevel = useContext(SearchLevelContext);
  const [enclosingSearch] = useSearchLevelValues(enclosingLevel);
  // The document page searches passages at its own base level, so the table's links carry the
  // enclosing search flattened onto those params, narrowed to the filters that search can apply.
  // Inherited whole, the rest of the tree only draws chips there that filter nothing.
  const outboundSearch = useMemo(
    () => flattenLevelToBaseQuery({ ...enclosingSearch, filters: conceptFiltersOnly(enclosingSearch.filters) }),
    [enclosingSearch]
  );
  const { close: closeDocumentLevel, id: documentLevelId, open: openDocumentLevel } = useNestedSearchLevel("document");
  const [lastDocumentDrawerId, setLastDocumentDrawerId] = useState<string | null>(null); // Keeps the document in the drawer while it closes

  const hasDocumentsToDisplay = family.children.length > 0;

  const onDocumentClick = (document: TGraphDocument) => {
    if (!document.slug) return;
    setLastDocumentDrawerId(document.slug);
    openDocumentLevel(document.slug, seedPassageLevel(enclosingSearch));
  };

  const onDocumentDrawerOpenChange = (open: boolean) => {
    if (!open) closeDocumentLevel();
  };

  return (
    <Section block="documents" title="Documents" wide>
      <div className="col-start-1 -col-end-1">
        {hasDocumentsToDisplay && (
          <>
            <div className="pb-6 flex gap-1">
              <LucideInfo size={16} className="pt-1 h-full shrink-0 text-text-brand" />
              <p>Each {getCategoryText("familySingular")} in our database can contain one or more documents.</p>
            </div>
            {isLitigationCase(family) ? (
              <CaseEventsTable caseDocument={family} includeCaseEvents={false} onDocumentClick={onDocumentClick} search={outboundSearch} />
            ) : (
              <DocumentsTable family={family} onDocumentClick={onDocumentClick} search={outboundSearch} />
            )}
          </>
        )}
        {!hasDocumentsToDisplay && <p className="italic">There are no documents to display yet. Check back later.</p>}
      </div>

      <DocumentDrawer
        documentSlug={documentLevelId ?? lastDocumentDrawerId}
        family={family}
        onOpenChange={onDocumentDrawerOpenChange}
        open={!!documentLevelId}
      />
    </Section>
  );
};
