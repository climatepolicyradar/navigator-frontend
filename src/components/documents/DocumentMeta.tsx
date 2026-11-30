import { TGraphDocument } from "@/api/documentGraph";
import { Geographies } from "@/components/molecules/geographies/Geographies";
import { getLanguage } from "@/helpers/getLanguage";
import { category, documentTypeLabel, familyMetadata, geographies, languages, role } from "@/utils/documentGraph";
import { getYear } from "@/utils/timedate";

export const DocumentMeta = ({
  family,
  isMain,
  document,
  document_type,
}: {
  family: TGraphDocument;
  isMain: boolean;
  document: TGraphDocument;
  document_type: string;
}) => {
  const year = getYear(family.published_date);

  return (
    <div className="py-4 my-4 md:my-2 md:flex justify-between items-center">
      <div className="flex flex-col text-sm gap-2">
        <div className="flex items-center gap-2 middot-between flex-wrap">
          <Geographies geographyLabels={geographies(family)} />
          {category(family) === "Report" && year !== null && <span>{year}</span>}
          {!isMain && role(document) && <span className="capitalize">{role(document).toLowerCase()}</span>}
          {category(family) === "Report" && familyMetadata(family).author && familyMetadata(family).author.length > 0 && (
            <span className="capitalize">{familyMetadata(family).author.join(", ")}</span>
          )}
          <span className="capitalize">{documentTypeLabel(family)}</span>
          {document_type && (
            <span className="capitalize" data-cy="family-metadata-document_type">
              {document_type}
            </span>
          )}
          {!!languages(document)[0] && (
            <span>
              {getLanguage(languages(document)[0])}
              {!!document.variant && ` (${document.variant})`}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
