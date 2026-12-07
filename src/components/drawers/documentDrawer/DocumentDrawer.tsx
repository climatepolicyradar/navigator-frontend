import { Loader, LucideExternalLink } from "lucide-react";
import { useMemo } from "react";

import { Drawer } from "@/components/atoms/drawer/Drawer";
import { PageLink } from "@/components/atoms/pageLink/PageLink";
import { PassageSearch } from "@/components/organisms/passageSearch/PassageSearch";
import { DEFAULT_DOCUMENT_TITLE } from "@/constants/document";
import { SearchLevelContext } from "@/context/SearchLevelContext";
import { useSearchLevelValues } from "@/hooks/useSearchLevel";
import { TPrincipal } from "@/types";
import { conceptTaxonomy } from "@/utils/labels";
import { flattenLevelToBaseQuery } from "@/utils/search/searchLevels";

interface IProps {
  documentSlug: string | null;
  family: TPrincipal;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}

export const DocumentDrawer = ({ documentSlug, family, onOpenChange, open }: IProps) => {
  // The drawer's own search, flattened onto the base params of the document page it links to
  const [documentSearch] = useSearchLevelValues("document");
  const outboundQuery = flattenLevelToBaseQuery(documentSearch);

  const document = useMemo(() => family.children.find((doc) => doc.slug === documentSlug), [family, documentSlug]);
  const concepts = useMemo(() => (document ? conceptTaxonomy(document) : []), [document]);

  /* Return an empty drawer if there is no matching document */
  if (!document) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange} title="Document" trackScroll wide>
        <Loader height="18" width="18" className="animate-spin" />
      </Drawer>
    );
  }

  const title = document.title || DEFAULT_DOCUMENT_TITLE;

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
              {title}
            </PageLink>
          </span>
        ) : (
          title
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
        <PassageSearch documents={[document]} taxonomy={concepts} subject="this document" />
      </SearchLevelContext>
    </Drawer>
  );
};
