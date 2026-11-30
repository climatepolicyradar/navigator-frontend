import { CircleAlert, MoveUpRight } from "lucide-react";
import { useEffect, useState } from "react";

import { TGraphDocument } from "@/api/documentGraph";
import { Alert } from "@/components/Alert";
import { ExternalLink } from "@/components/ExternalLink";
import { Button } from "@/components/atoms/button/Button";
import { FiveColumns } from "@/components/atoms/columns/FiveColumns";
import { BreadCrumbs } from "@/components/breadcrumbs/Breadcrumbs";
import { DocumentMetaRenderer } from "@/components/documents/renderers/DocumentMetaRenderer";
import { Heading } from "@/components/typography/Heading";
import { MAX_FAMILY_SUMMARY_LENGTH_BRIEF } from "@/constants/document";
import { useFamilyPageHeaderData } from "@/hooks/useFamilyPageHeaderData";
import { languages, role } from "@/utils/documentGraph";
import { truncateString } from "@/utils/truncateString";

interface IProps {
  document: TGraphDocument;
  family: TGraphDocument;
  handleViewOtherDocsClick: (e: React.FormEvent<HTMLButtonElement>) => void;
  handleViewSourceClick: (e: React.FormEvent<HTMLButtonElement>) => void;
}

const containsNonEnglish = (languages: string[]) => {
  return languages.some((lang) => lang !== "eng");
};

export const DocumentHead = ({ document, family, handleViewOtherDocsClick, handleViewSourceClick }: IProps) => {
  const [showFullSummary, setShowFullSummary] = useState(false);
  const [summary, setSummary] = useState("");

  const { breadcrumbGeography, breadcrumbParentGeography } = useFamilyPageHeaderData(family);
  const isMain = role(document).toLowerCase().includes("main");
  const breadcrumbFamily = {
    label: family.title,
    href: `/document/${family.slug}`,
  };
  const breadcrumbLabel = isMain ? "Document" : role(document).toLowerCase();
  const translated = languages(document).length === 0 || containsNonEnglish(languages(document));

  useEffect(() => {
    if (family.description) {
      const text = family.description;
      if (showFullSummary) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSummary(text);
      } else {
        setSummary(truncateString(text, MAX_FAMILY_SUMMARY_LENGTH_BRIEF));
      }
    }
  }, [family, showFullSummary]);

  return (
    <div className="bg-white border-solid border-lineBorder border-b border-[#d1d5db]">
      <BreadCrumbs
        geography={breadcrumbGeography}
        parentGeography={breadcrumbParentGeography}
        family={breadcrumbFamily}
        label={breadcrumbLabel ? <span className="capitalize">{breadcrumbLabel}</span> : document.title}
      />
      <FiveColumns>
        <div className="col-start-1 -col-end-1 flex flex-col justify-between gap-x-10 lg:flex-row flex-wrap">
          <div className="flex-1 my-4">
            <Heading level={1}>{document.title}</Heading>
            <DocumentMetaRenderer family={family} isMain={isMain} document={document} />

            <div className="text-content" dangerouslySetInnerHTML={{ __html: summary.replace(/\r?\n/g, "<br/>") }} />
            {family.description.length > MAX_FAMILY_SUMMARY_LENGTH_BRIEF && (
              <div className="mt-1">
                <button onClick={() => setShowFullSummary(!showFullSummary)} className="anchor alt text-sm">
                  {showFullSummary ? "Hide full summary" : "Read more"}
                </button>
              </div>
            )}
          </div>

          <div>
            <div className="my-4 flex flex-row gap-2 lg:flex-col">
              {(family.children ?? []).length > 1 && (
                <Button color="mono" rounded variant="outlined" onClick={handleViewOtherDocsClick} data-cy="view-source">
                  Other documents in this entry ({(family.children ?? []).length})
                </Button>
              )}
              <Button
                color="mono"
                content="both"
                rounded
                variant="outlined"
                className="justify-between"
                onClick={handleViewSourceClick}
                data-cy="view-source"
              >
                View source document
                <MoveUpRight height="16" width="16" />
              </Button>
            </div>
          </div>
        </div>

        {translated && (
          <div className="col-start-1 -col-end-1 flex my-4">
            <Alert
              message={
                <>
                  Any English translations of this document have been provided by Google Cloud Translate. They may not be 100% accurate.{" "}
                  <ExternalLink url="https://form.jotform.com/233293886694373" className="underline text-blue-600 hover:text-blue-800">
                    Get notified when full document translations are available.
                  </ExternalLink>
                </>
              }
              icon={<CircleAlert height="16" width="16" />}
            />
          </div>
        )}
      </FiveColumns>
    </div>
  );
};
