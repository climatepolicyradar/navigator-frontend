import { useMemo } from "react";

import { TGraphDocument } from "@/api/documentGraph";
import { Drawer } from "@/components/atoms/drawer/Drawer";
import { PageLink } from "@/components/atoms/pageLink/PageLink";
import { InteractiveTable } from "@/components/organisms/interactiveTable/InteractiveTable";
import { ARROW_UP_RIGHT, ID_SEPARATOR } from "@/constants/chars";
import { IFamilyDocumentTopics } from "@/types";
import { getConceptStoreLink } from "@/utils/getConceptStoreLink";
import { flattenCountedLabels } from "@/utils/labels/flattenCountedLabels";
import {
  getTopicDrawerDocumentTableRows,
  TDocumentMentionsTableColumnId,
  TOPIC_DRAWER_DOCUMENTS_TABLE_COLUMNS,
} from "@/utils/tables/topic/topicDrawerDocumentTable";
import { firstCase } from "@/utils/text/firstCase";

interface IProps {
  family: TGraphDocument;
  familyTopics: IFamilyDocumentTopics;
  onOpenChange: (open: boolean) => void; // Triggered each time the drawer is opened or closed
  open: boolean; // Whether the drawer is currently open. Necessitates useState
  topicWikibaseId: string | null; // The currently displayed topic
}

export const TopicDrawer = ({ family, familyTopics, onOpenChange, open, topicWikibaseId }: IProps) => {
  const topic = useMemo(
    () => flattenCountedLabels(familyTopics.topics).find((topic) => topic.id === `concept${ID_SEPARATOR}${topicWikibaseId}`),
    [familyTopics, topicWikibaseId]
  );

  // Returns an empty drawer if there is no matching topic (zero state, ensures drawer is always rendered)
  if (!topic) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange} title="Topic" trackScroll>
        {null}
      </Drawer>
    );
  }

  const topicName = firstCase(topic.value);
  const documentRows = getTopicDrawerDocumentTableRows(family, familyTopics, topic);

  return (
    <Drawer open={open} onOpenChange={onOpenChange} title={topicName} trackScroll>
      <div className="grid grid-cols-[120px_auto] gap-x-3 gap-y-2 text-sm text-text-secondary leading-5">
        <div className="font-medium">Definition</div>
        <p>{firstCase(topic.description ?? "")}</p>
        <div className="font-medium">Methodology</div>
        <div>
          <PageLink
            external
            href={getConceptStoreLink(topic.id.split(ID_SEPARATOR)[1])}
            className="underline underline-offset-4 decoration-border-normal hover:decoration-inky-blue"
          >
            View source data&nbsp;<span className="text-text-tertiary">{ARROW_UP_RIGHT}</span>
          </PageLink>
        </div>
      </div>

      {documentRows.length > 0 && (
        <>
          <h3 className="mt-9 mb-5 text-lg text-text-primary font-heavy leading-6">Documents that mention this topic</h3>
          <InteractiveTable<TDocumentMentionsTableColumnId>
            columns={TOPIC_DRAWER_DOCUMENTS_TABLE_COLUMNS}
            rows={documentRows}
            defaultSort={{ column: "mentions", order: "desc" }}
          />
          <p className="mt-3 text-sm text-text-tertiary italic">
            We automatically identify mentions of key topics in documents, helping you quickly find exactly where they are. Accuracy is not 100%.{" "}
            <PageLink
              href="/faq"
              hash="topics-faqs"
              className="inline-block underline underline-offset-4 decoration-border-normal hover:decoration-inky-blue"
            >
              Learn more
            </PageLink>
          </p>
        </>
      )}
    </Drawer>
  );
};
