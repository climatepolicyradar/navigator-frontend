import { useState } from "react";

import { CollectionEventsTable } from "@/components/documentTables/DocumentTables";
import { Section } from "@/components/molecules/section/Section";
import { TLitigationCollection } from "@/types";
import { getEntryCount } from "@/utils/litigationCase";

const MAX_ENTRIES_SHOWN = 8;

interface IProps {
  collection: TLitigationCollection;
}

export const EventsBlock = ({ collection }: IProps) => {
  const [showAllEntries, setShowAllEntries] = useState(false);

  const entryCount = collection.children.reduce((count, litigationCase) => count + getEntryCount(litigationCase), 0);
  const entriesToHide = entryCount > MAX_ENTRIES_SHOWN;

  const toggleShowAll = () => {
    setShowAllEntries((current) => !current);
  };

  return (
    <Section block="events" title="Procedural history" wide>
      <div className="col-start-1 -col-end-1">
        <CollectionEventsTable collection={collection} maxRows={showAllEntries ? 0 : MAX_ENTRIES_SHOWN} />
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
