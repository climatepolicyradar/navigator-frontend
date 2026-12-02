import { useState } from "react";

import { PageLink } from "@/components/atoms/pageLink/PageLink";
import { CaseEventsTable } from "@/components/documentTables/DocumentTables";
import { Section } from "@/components/molecules/section/Section";
import { ARROW_UP_RIGHT } from "@/constants/chars";
import { TLitigationCase } from "@/types";
import { getCourts, getEntryCount } from "@/utils/litigationCase";
import { pluralise } from "@/utils/pluralise";

const MAX_ENTRIES_SHOWN = 4;

interface IProps {
  family: TLitigationCase;
}

export const FamilyBlock = ({ family }: IProps) => {
  const [showAllEntries, setShowAllEntries] = useState(false);

  const entryCount = getEntryCount(family);
  const entriesToHide = entryCount > MAX_ENTRIES_SHOWN;
  const caseNumber = family.attributes.case_number;
  const courts = getCourts(family);

  const toggleShowAll = () => {
    setShowAllEntries((current) => !current);
  };

  return (
    <Section id={`section-${family.id}`} wide>
      <div className="col-start-1 -col-end-1">
        <PageLink keepQuery href={`/document/${family.slug}`}>
          <h2 className="text-2xl text-[#030712] font-heavy leading-tight hover:underline underline-offset-6">
            {family.title}&nbsp;
            <span className="text-[#0038a9]">{ARROW_UP_RIGHT}</span>
          </h2>
        </PageLink>
        <div className="mt-2 mb-3 flex gap-4 flex-wrap text-sm text-[#6b7280] leading-none">
          {caseNumber && <span>{caseNumber}</span>}
          {courts && <span>{courts}</span>}
          <span>
            {entryCount} {pluralise(entryCount, ["entry", "entries"])}
          </span>
        </div>
        <CaseEventsTable caseDocument={family} maxRows={showAllEntries ? 0 : MAX_ENTRIES_SHOWN} />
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
