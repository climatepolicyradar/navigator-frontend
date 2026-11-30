import { TGraphDocument } from "@/api/documentGraph";
import { eventType } from "@/utils/documentGraph";

export const getApprovedYearFromEvents = (doc: TGraphDocument) => {
  const event = doc.events[0];

  if (event?.timestamp && ["Approved", "Project Approved", "Published"].includes(eventType(doc, event))) {
    return String(new Date(event.timestamp).getUTCFullYear());
  }

  return null;
};
