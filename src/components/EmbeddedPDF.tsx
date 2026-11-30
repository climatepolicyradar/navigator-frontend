import Script from "next/script";
import { useRef, useMemo, useEffect, useContext } from "react";

import { TGraphDocument } from "@/api/documentGraph";
import { Loading } from "@/components/atoms/loading/Loading";
import { AdobeContext } from "@/context/AdobeContext";
import usePDFPreview, { TViewerPassage } from "@/hooks/usePDFPreview";
import { TLoadingStatus } from "@/types";

interface IProps {
  document: TGraphDocument;
  // Accepts passages from either the legacy Vespa search or the v2 passages endpoint.
  documentPassageMatches?: TViewerPassage[];
  pageNumber?: number;
  startingPageNumber?: number;
  searchStatus?: TLoadingStatus;
}

const EmbeddedPDF = ({ document, documentPassageMatches = [], pageNumber = null, startingPageNumber }: IProps) => {
  const containerRef = useRef(null);
  const adobeKey = useContext(AdobeContext);

  const pdfPreview = usePDFPreview(document, adobeKey);

  // Ensure the instance of the PDF client is not reset on re-render
  // otherwise we lose the ability to interact with the pdf

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const { changePage, registerPassages } = useMemo(() => pdfPreview, [document, adobeKey]);

  useEffect(() => {
    if (pageNumber) changePage(pageNumber);
  }, [changePage, pageNumber]);

  useEffect(() => {
    registerPassages(documentPassageMatches, startingPageNumber).finally(() => {});
  }, [registerPassages, documentPassageMatches, startingPageNumber]);

  return (
    <>
      <Script src="https://acrobatservices.adobe.com/view-sdk/viewer.js" />
      {!document ? (
        <div className="flex-1 flex justify-center">
          <Loading />
        </div>
      ) : (
        <div ref={containerRef} id="pdf-div" className="h-full" data-analytics-document={document.source?.type}></div>
      )}
    </>
  );
};

export default EmbeddedPDF;
