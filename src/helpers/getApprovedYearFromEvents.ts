import { TGraphEvent } from "@/types";

export const getApprovedYearFromEvents = (events: TGraphEvent[]): string | null => {
  const approvalEvent = events.find((event) => ["approved", "project approved", "published"].includes(event.value.toLowerCase()));
  return approvalEvent?.timestamp ? String(new Date(approvalEvent.timestamp).getUTCFullYear()) : null;
};
