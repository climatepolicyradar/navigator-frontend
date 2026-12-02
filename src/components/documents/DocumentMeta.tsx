import { getDocumentTypeLabel } from "@/bff/methods/getDocumentTypeLabel";
import { Geographies } from "@/components/molecules/geographies/Geographies";
import { getLanguage } from "@/helpers/getLanguage";
import { TChildDocument } from "@/types";
import { documentType, geographies, labelValues, languageIsoCodes } from "@/utils/labels";
import { getYear } from "@/utils/timedate";

type TProps = {
  isMain: boolean;
  document: TChildDocument;
};

export const DocumentMeta = ({ isMain, document }: TProps) => {
  const [family] = document.parents;
  const year = getYear(family.published_date);
  const isReport = labelValues(family, "category").includes("Report");
  const authors = labelValues(family, "author");
  const role = labelValues(document, "role")[0]?.toLowerCase();
  const language = languageIsoCodes(document)[0];
  const type = documentType(document);

  return (
    <div className="py-4 my-4 md:my-2 md:flex justify-between items-center">
      <div className="flex flex-col text-sm gap-2">
        <div className="flex items-center gap-2 middot-between flex-wrap">
          <Geographies geographyLabels={geographies(family)} />
          {isReport && year !== null && <span>{year}</span>}
          {!isMain && role && <span className="capitalize">{role}</span>}
          {isReport && authors.length > 0 && <span className="capitalize">{authors.join(", ")}</span>}
          <span className="capitalize">{getDocumentTypeLabel(family.labels)}</span>
          {type && (
            <span className="capitalize" data-cy="family-metadata-document_type">
              {type}
            </span>
          )}
          {!!language && (
            <span>
              {getLanguage(language)}
              {!!document.variant && ` (${document.variant})`}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
