import { Loader, LucideExternalLink } from "lucide-react";

import { TGraphDocument } from "@/api/documentGraph";
import { Drawer } from "@/components/atoms/drawer/Drawer";
import { PageLink } from "@/components/atoms/pageLink/PageLink";
import { ViewMore } from "@/components/molecules/viewMore/ViewMore";
import { PassageSearch } from "@/components/organisms/passageSearch/PassageSearch";
import { SearchLevelContext } from "@/context/SearchLevelContext";
import { getLanguage } from "@/helpers/getLanguage";
import { useSearchLevelValues } from "@/hooks/useSearchLevel";
import { IMetadata } from "@/types";
import { category, documentType, eventType, languages, role } from "@/utils/documentGraph";
import { flattenLevelToBaseQuery } from "@/utils/search/searchLevels";
import { firstCase } from "@/utils/text/firstCase";
import { formatDateShort } from "@/utils/timedate";

interface IProps {
  documentSlug: string | null;
  family: TGraphDocument;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}

export const DocumentDrawer = ({ documentSlug, family, onOpenChange, open }: IProps) => {
  // The drawer's own search, flattened onto the base params of the document page it links to
  const [documentSearch] = useSearchLevelValues("document");
  const outboundQuery = flattenLevelToBaseQuery(documentSearch);

  const isLitigation = category(family) === "Litigation";

  /* Get the document and its associated event if present */
  const document: TGraphDocument | null = (family.children ?? []).find((doc) => doc.slug === documentSlug) ?? null;
  const event = isLitigation ? document?.events[0] : undefined;

  /* Return an empty drawer if there is no matching document */
  if (!document) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange} title="Document" trackScroll wide>
        <Loader height="18" width="18" className="animate-spin" />
      </Drawer>
    );
  }

  const metadata: IMetadata[] = [];

  if (isLitigation && event) {
    const actionTaken = document.attributes?.type === "litigation_case_document" ? document.attributes.action_taken : null;
    metadata.push(
      { label: "Filing date", value: event.timestamp ? formatDateShort(new Date(event.timestamp)) : null },
      { label: "Type", value: eventType(document, event) }
    );
    if (actionTaken) {
      metadata.push({ label: "Action taken", value: actionTaken });
    }
    if (document.description) {
      metadata.push({
        label: "Summary",
        value: (
          <ViewMore context="document-drawer" maxLines={5} buttonText={["Read more", "Read less"]}>
            {document.description}
          </ViewMore>
        ),
      });
    }
  } else if (!isLitigation) {
    if (role(document)) {
      metadata.push({
        label: "Role",
        value: firstCase(role(document).toLowerCase()) + (role(document).toLowerCase().includes("main") ? " document" : ""),
      });
    }
    if (documentType(document)) metadata.push({ label: "Type", value: documentType(document) });
    if (languages(document)[0]) {
      metadata.push({
        label: "Language",
        value: getLanguage(languages(document)[0]) + (document.variant ? ` (${document.variant})` : ""),
      });
    }
  }

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      title={
        document.slug ? (
          <span className="block pt-0 md:pt-5">
            <PageLink
              keepQuery
              query={outboundQuery}
              href={"/documents/" + document.slug}
              className="text-xl md:text-2xl lg:text-3xl text-inky-blue underline-offset-5 hover:underline"
            >
              {document.title}
            </PageLink>
          </span>
        ) : (
          document.title
        )
      }
      titleExtras={
        document.slug ? (
          <PageLink
            external
            keepQuery
            query={outboundQuery}
            href={"/documents/" + document.slug}
            className="text-neutral-500 hover:text-neutral-800 justify-end"
          >
            <LucideExternalLink width={20} height={20} />
          </PageLink>
        ) : undefined
      }
      trackScroll
      wide
    >
      <SearchLevelContext value="document">
        <PassageSearch documents={[document]} taxonomy={document.taxonomy ?? []} subject="this document" />
      </SearchLevelContext>
    </Drawer>
  );
};
