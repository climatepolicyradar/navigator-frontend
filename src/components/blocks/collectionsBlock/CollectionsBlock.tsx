import { PageLink } from "@/components/atoms/pageLink/PageLink";
import { Section } from "@/components/molecules/section/Section";
import { ViewMore } from "@/components/molecules/viewMore/ViewMore";
import { TGraphDocument, TPrincipal } from "@/types";
import { pluralise } from "@/utils/pluralise";

interface IProps {
  family: TPrincipal;
}

export const CollectionsBlock = ({ family }: IProps) => {
  if (family.parents.length === 0) return null;

  const renderCollection = (collection: TGraphDocument) => {
    const families = collection.children ?? [];
    const description = collection.description || families[0]?.description;
    const hasOtherDocuments = families.some((collectionFamily) => collectionFamily.id !== family.id);

    return (
      <div key={collection.id}>
        <h3 className="text-base text-text-primary font-medium leading-6">{collection.title}</h3>
        {description && (
          <ViewMore context="family-collection-description" maxHeight={96} containerClasses="my-4">
            <div className="text-content" dangerouslySetInnerHTML={{ __html: description.replace(/\r?\n/g, "<br/>") }} />
          </ViewMore>
        )}
        {hasOtherDocuments && (
          <>
            <h3 className="mt-4 text-base text-text-primary font-medium leading-6">Other documents in this collection:</h3>
            <ul className="list-disc pl-4">
              {families.map((collectionFamily) => (
                <li key={collectionFamily.id} className="my-2">
                  <PageLink
                    href={`/document/${collectionFamily.slug}`}
                    className="text-[#374151] underline underline-offset-4 decoration-[#d1d5db] hover:decoration-[#6b7280]"
                  >
                    {collectionFamily.title}
                  </PageLink>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    );
  };

  const title = pluralise(family.parents.length, ["Part of a collection", `Part of ${family.parents.length} collections`]);

  return (
    <Section block="collections" title={title}>
      <div className="col-start-1 -col-end-1 flex flex-col gap-4">{family.parents.map(renderCollection)}</div>
    </Section>
  );
};
