import { z } from "zod";
import { mockLostFoundItems, mockStations } from "@/data/stationsense";
import { createId, readStored, writeStored } from "@/lib/storage";
import type { LFItem, ReportLostFoundInput, ReportLostFoundResult } from "@/types/stationsense";

export type {
  LFItem,
  LostFoundKind,
  LostFoundStatus,
  ReportLostFoundInput,
  ReportLostFoundResult,
} from "@/types/stationsense";

const reportLostFoundSchema = z.object({
  kind: z.enum(["lost", "found"]),
  item_name: z.string().trim().min(1).max(120),
  item_type: z.string().trim().min(1).max(60),
  description: z.string().trim().max(1000).default(""),
  image_url: z.string().max(2_000_000).optional().nullable(),
  station_id: z.string().uuid().optional().nullable(),
  platform: z.string().trim().max(20).optional().nullable(),
  coach: z.string().trim().max(20).optional().nullable(),
  location_note: z.string().trim().max(200).optional().nullable(),
  contact_info: z.string().trim().min(3).max(200),
  occurred_at: z.string().datetime().optional(),
});

const LOST_FOUND_KEY = "stationsense.mock.lost-found";

function readUserItems() {
  return readStored<LFItem[]>(LOST_FOUND_KEY, []);
}

function getAllItems() {
  return [...readUserItems(), ...mockLostFoundItems].sort((a, b) => {
    return new Date(b.occurred_at).getTime() - new Date(a.occurred_at).getTime();
  });
}

export async function listLostFound(): Promise<{ items: LFItem[] }> {
  return { items: getAllItems() };
}

export async function reportLostFound(input: ReportLostFoundInput): Promise<ReportLostFoundResult> {
  const parsed = reportLostFoundSchema.parse(input);
  const station = parsed.station_id
    ? mockStations.find((item) => item.id === parsed.station_id) ?? null
    : null;
  const occurredAt = parsed.occurred_at ?? new Date().toISOString();

  const item: LFItem = {
    id: createId(),
    kind: parsed.kind,
    item_name: parsed.item_name,
    item_type: parsed.item_type,
    description: parsed.description,
    image_url: parsed.image_url ?? null,
    station_id: parsed.station_id ?? null,
    station_name: station?.name ?? null,
    platform: parsed.platform ?? null,
    coach: parsed.coach ?? null,
    location_note: parsed.location_note ?? null,
    contact_info: parsed.contact_info,
    occurred_at: occurredAt,
    status: parsed.kind === "lost" ? "Lost" : "Found",
    lat: station?.lat ?? null,
    lng: station?.lng ?? null,
    created_at: new Date().toISOString(),
  };

  const existing = getAllItems();
  const oppositeKind = parsed.kind === "lost" ? "found" : "lost";
  const since = Date.now() - 7 * 86_400_000;
  const nameNeedle = parsed.item_name.toLowerCase();
  const matches = existing.filter((candidate) => {
    if (candidate.kind !== oppositeKind) return false;
    if (new Date(candidate.occurred_at).getTime() < since) return false;
    if (parsed.station_id && candidate.station_id && candidate.station_id !== parsed.station_id) {
      return false;
    }

    const sameType = candidate.item_type.toLowerCase() === parsed.item_type.toLowerCase();
    const candidateName = candidate.item_name.toLowerCase();
    const nameHit = candidateName.includes(nameNeedle) || nameNeedle.includes(candidateName);

    return sameType || nameHit;
  });

  writeStored(LOST_FOUND_KEY, [item, ...readUserItems()]);

  return {
    item,
    matches,
  };
}
