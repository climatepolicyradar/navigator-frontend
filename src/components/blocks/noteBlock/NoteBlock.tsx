import { TGraphAttribution } from "@/api/documentGraph";
import { Section } from "@/components/molecules/section/Section";
import { ViewMore } from "@/components/molecules/viewMore/ViewMore";
import { joinTailwindClasses } from "@/utils/tailwind";

interface IProps {
  attribution: TGraphAttribution | null;
}

export const NoteBlock = ({ attribution }: IProps) => {
  if (!attribution?.text) return null;
  const { image_url: corpusImage, provider: corpusImageAlt, text: corpusNote } = attribution;

  const viewMoreClasses = joinTailwindClasses("col-start-1 -col-end-1", corpusImage && "cols-3:col-start-3");

  return (
    <Section block="note" title="Note">
      <div className="grid grid-cols-subgrid gap-y-6 col-start-1 -col-end-1">
        {corpusImage && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="col-span-2 max-w-40 mt-2" src={`${corpusImage}`} alt={corpusImageAlt} />
          </>
        )}
        <ViewMore context="note-block" containerClasses={viewMoreClasses}>
          <div className="text-content" dangerouslySetInnerHTML={{ __html: corpusNote }}></div>
        </ViewMore>
      </div>
    </Section>
  );
};
