import orderBy from "lodash/orderBy";
import { Fragment, ReactNode } from "react";

import { ConceptLink } from "@/components/molecules/conceptLink/ConceptLink";
import { IMetadata, TPrincipal } from "@/types";
import { scrollToBlock } from "@/utils/blocks/scrollToBlock";
import { childMentions } from "@/utils/labels";
import { flattenCountedLabels } from "@/utils/labels/flattenCountedLabels";
import { pluralise } from "@/utils/pluralise";
import { joinNodes } from "@/utils/reactNode";
import { firstCase } from "@/utils/text/firstCase";

const MAX_SHOWN_TOPICS = 3;

export const getTopicsMetadataItem = (family: TPrincipal): IMetadata | null => {
  const topics = orderBy(
    flattenCountedLabels(family.taxonomy ?? [])
      .filter((topic) => topic.type === "concept")
      .map((topic) => ({ topic, topicCount: childMentions(family, topic.id) }))
      .filter(({ topicCount }) => topicCount > 0),
    ["topicCount"],
    ["desc"]
  );
  const visibleTopics = topics.slice(0, MAX_SHOWN_TOPICS);
  const hiddenTopicsCount = Math.max(0, topics.length - MAX_SHOWN_TOPICS);

  if (visibleTopics.length === 0) return null;

  const topicsNode: ReactNode[] = joinNodes(
    visibleTopics.map(({ topic }) => <ConceptLink key={topic.id} concept={topic} label={<>{firstCase(topic.value)}</>} />),
    ", "
  );

  if (hiddenTopicsCount > 0) {
    topicsNode.push(
      <Fragment key="others">
        &ensp;
        <button
          role="button"
          className="underline underline-offset-4 decoration-[#d1d5db] hover:decoration-[#6b7280]"
          onClick={scrollToBlock("topics")}
        >
          +{hiddenTopicsCount} {pluralise(hiddenTopicsCount, ["other", "others"])}
        </button>
      </Fragment>
    );
  }

  return {
    label: "Topics",
    value: topicsNode,
  };
};
