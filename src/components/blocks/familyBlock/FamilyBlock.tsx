import { useEffect, useMemo, useState } from "react";

import { TGraphDocument } from "@/api/documentGraph";
import { PageLink } from "@/components/atoms/pageLink/PageLink";
import { Section } from "@/components/molecules/section/Section";
import { InteractiveTable } from "@/components/organisms/interactiveTable/InteractiveTable";
import { ARROW_UP_RIGHT } from "@/constants/chars";
import { TLegalConcepts } from "@/utils/buildConceptHierarchy";
import { category } from "@/utils/documentGraph";
import { getCaseNumbers, getCourts, getEventTableColumns, getEventTableRows, TEventTableColumnId, TEventTableRow } from "@/utils/eventTable";
import { pluralise } from "@/utils/pluralise";

const MAX_ENTRIES_SHOWN = 4;

interface IProps {
  family: TGraphDocument;
  legalConcepts: TLegalConcepts;
}

export const FamilyBlock = ({ family, legalConcepts }: IProps) => {
  const [showAllEntries, setShowAllEntries] = useState(false);
  const [updatedRowsWithLocalisedDates, setUpdatedRowsWithLocalisedDates] = useState<TEventTableRow[]>(null);

  const isLitigation = category(family) === "Litigation";

  const tableColumns = useMemo(() => getEventTableColumns({ isLitigation }), [isLitigation]);
  const tableRows = useMemo(() => getEventTableRows({ families: [family], isLitigation, legalConcepts }), [family, isLitigation, legalConcepts]);
  const entriesToHide = tableRows.length > MAX_ENTRIES_SHOWN;

  const toggleShowAll = () => {
    setShowAllEntries((current) => !current);
  };

  const caseNumbers = getCaseNumbers(family);
  const courts = getCourts(family, legalConcepts);

  useEffect(() => {
    const language = navigator?.language;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUpdatedRowsWithLocalisedDates(getEventTableRows({ families: [family], language, isLitigation, legalConcepts }));
  }, [family, isLitigation, legalConcepts]);

  return (
    <Section id={`section-${family.slug}`} wide>
      <div className="col-start-1 -col-end-1">
        <PageLink keepQuery href={`/document/${family.slug}`}>
          <h2 className="text-2xl text-[#030712] font-heavy leading-tight hover:underline underline-offset-6">
            {family.title}&nbsp;
            <span className="text-[#0038a9]">{ARROW_UP_RIGHT}</span>
          </h2>
        </PageLink>
        <div className="mt-2 mb-3 flex gap-4 flex-wrap text-sm text-[#6b7280] leading-none">
          {caseNumbers && <span>{caseNumbers}</span>}
          {courts && <span>{courts}</span>}
          <span>
            {tableRows.length} {pluralise(tableRows.length, ["entry", "entries"])}
          </span>
        </div>
        <InteractiveTable<TEventTableColumnId>
          columns={tableColumns}
          defaultSort={{ column: "date", order: "desc" }}
          rows={updatedRowsWithLocalisedDates || tableRows}
          maxRows={showAllEntries ? 0 : MAX_ENTRIES_SHOWN}
        />
        {entriesToHide && (
          <button
            type="button"
            onClick={toggleShowAll}
            className="p-2 mt-2 hover:bg-[#f9fafb] active:bg-[#f3f4f6] border border-[#d1d5db] rounded-md text-sm text-[#374151] leading-4 font-medium"
          >
            {showAllEntries ? "Show less" : "Show all"}
          </button>
        )}
      </div>
    </Section>
  );
};
