import { useEffect, useState } from "react";

import { TGraphDocument } from "@/api/documentGraph";
import { Section } from "@/components/molecules/section/Section";
import { InteractiveTable } from "@/components/organisms/interactiveTable/InteractiveTable";
import { TLegalConcepts } from "@/utils/buildConceptHierarchy";
import { getEventTableColumns, getEventTableRows, TEventTableColumnId, TEventTableRow } from "@/utils/eventTable";

const MAX_ENTRIES_SHOWN = 8;

interface IProps {
  families: TGraphDocument[];
  legalConcepts: TLegalConcepts;
}

export const EventsBlock = ({ families, legalConcepts }: IProps) => {
  const [showAllEntries, setShowAllEntries] = useState(false);
  const [updatedRowsWithLocalisedDates, setUpdatedRowsWithLocalisedDates] = useState<TEventTableRow[]>(null);

  const tableColumns = getEventTableColumns({ isLitigation: true, showFamilyColumns: true });
  const tableRows = getEventTableRows({ families, isLitigation: true, legalConcepts });
  const entriesToHide = tableRows.length > MAX_ENTRIES_SHOWN;

  const toggleShowAll = () => {
    setShowAllEntries((current) => !current);
  };

  useEffect(() => {
    const language = navigator?.language;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUpdatedRowsWithLocalisedDates(getEventTableRows({ families, language, isLitigation: true, legalConcepts }));
  }, [families, legalConcepts]);

  return (
    <Section block="events" title="Procedural history" wide>
      <div className="col-start-1 -col-end-1">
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
            className="p-2 mt-3 hover:bg-[#f9fafb] active:bg-[#f3f4f6] border border-[#d1d5db] rounded-md text-sm text-[#374151] leading-4 font-medium"
          >
            {showAllEntries ? "View less" : "View more"}
          </button>
        )}
      </div>
    </Section>
  );
};
