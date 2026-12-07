import { TGraphDocument, TLitigationCollection } from "@/types";

const graphDocument = (overrides: Partial<TGraphDocument>): TGraphDocument => ({
  id: "",
  type: "document",
  slug: null,
  title: null,
  description: null,
  published_date: null,
  last_updated_date: null,
  source: null,
  variant: null,
  attributes: null,
  attribution: null,
  labels: [],
  taxonomy: null,
  events: [],
  parents: null,
  children: null,
  ...overrides,
});

const filedDocument = (id: string, title: string, entityType: string, timestamp: string, actionTaken: string | null = null): TGraphDocument =>
  graphDocument({
    id,
    slug: id,
    title,
    source: {
      type: "cdn",
      url: `https://cdn.example.org/${id}.pdf`,
      source: { type: "external", url: `https://example.org/${id}.pdf`, content_type: "application/pdf" },
    },
    attributes: actionTaken ? { type: "litigation_case_document", action_taken: actionTaken } : null,
    labels: [{ id: `entity_type::${entityType}`, type: "entity_type", value: entityType, relationship: "entity_type", mention_count: null }],
    events: [{ timestamp, value: "Filed" }],
  });

export const COLLECTION_STUB: TLitigationCollection = {
  ...graphDocument({
    id: "Sabin.collection.154.0",
    type: "collection",
    slug: "juliana-v-united-states_a1b2c3",
    title: "Juliana v. United States",
    description:
      "Action by young plaintiffs asserting that the federal government violated their constitutional rights by causing dangerous carbon dioxide concentrations.",
  }),
  children: [
    {
      ...graphDocument({
        id: "Sabin.family.88891.0",
        type: "principal",
        slug: "juliana-v-united-states_83df",
        title: "Juliana v. United States",
        attribution: { provider: "Sabin Center for Climate Change Law", text: "", image_url: null, url: "https://climatecasechart.com/" },
        taxonomy: [
          {
            id: "jurisdiction::United States",
            type: "jurisdiction",
            value: "United States",
            count: 1,
            children: [{ id: "jurisdiction::Ninth Circuit", type: "jurisdiction", value: "Ninth Circuit", count: 1, children: [] }],
          },
        ],
        children: [
          filedDocument("complaint", "Complaint", "Complaint", "2015-08-12T00:00:00Z"),
          filedDocument("motion-to-dismiss", "Motion to Dismiss", "Motion", "2015-11-17T00:00:00Z", "Motion to dismiss filed."),
          filedDocument("opinion", "Opinion", "Opinion", "2020-01-17T00:00:00Z", "Ninth Circuit reversed."),
        ],
      }),
      attributes: { type: "litigation_case", case_number: "18-36082", provider_id: "1", status: "Dismissed" },
    },
  ],
};
