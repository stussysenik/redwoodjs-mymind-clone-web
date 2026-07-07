export type {
  Card,
  CardType,
  SaveCardRequest,
  GraphNode,
  GraphEdge,
  GraphData,
  FidelityStatus,
  MediaSource,
  EnrichmentStatus,
  CardMetadata,
} from "@/lib/api-client";

export interface SaveCardResponse {
  id: string;
  status: "saved" | "enriching";
}
