import { z } from "zod";
import { mockFacilities, mockStations } from "@/data/stationsense";
import { createId, readStored, writeStored } from "@/lib/storage";
import type {
  AppUser,
  CrowdLevel,
  FeedbackInput,
  RegisterUserInput,
  StationDetail,
  Station,
  Facility,
} from "@/types/stationsense";

export type {
  AppUser,
  CrowdLevel,
  Facility,
  FeedbackInput,
  RegisterUserInput,
  Station,
  StationDetail,
} from "@/types/stationsense";

const stationDetailSchema = z.object({
  id: z.string().uuid(),
});

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(255),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(20)
    .regex(/^[+0-9\s-]+$/, "Invalid phone"),
});

const feedbackSchema = z.object({
  message: z.string().trim().min(3).max(1000),
  rating: z.number().int().min(1).max(5),
  userId: z.string().uuid().optional().nullable(),
});

const USERS_KEY = "stationsense.mock.users";
const FEEDBACK_KEY = "stationsense.mock.feedback";

function computeCrowd(facilities: Facility[]): CrowdLevel {
  const total = facilities.reduce((sum, facility) => sum + facility.total_capacity, 0);
  const available = facilities.reduce((sum, facility) => sum + facility.available_units, 0);

  if (total === 0) return "Low";

  const usage = 1 - available / total;
  if (usage > 0.7) return "High";
  if (usage >= 0.4) return "Medium";
  return "Low";
}

export async function listStations(): Promise<{ stations: Station[] }> {
  return {
    stations: [...mockStations].sort((a, b) => a.name.localeCompare(b.name)),
  };
}

export async function getStationDetail(id: string): Promise<StationDetail> {
  const parsed = stationDetailSchema.parse({ id });
  const station = mockStations.find((item) => item.id === parsed.id) ?? null;
  const facilities = mockFacilities
    .filter((facility) => facility.station_id === parsed.id)
    .sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name));

  return {
    station,
    facilities,
    crowd: computeCrowd(facilities),
  };
}

export async function registerUser(input: RegisterUserInput): Promise<{ user: AppUser }> {
  const parsed = registerSchema.parse(input);
  const users = readStored<AppUser[]>(USERS_KEY, []);
  const existing = users.find((user) => user.email === parsed.email);

  if (existing) {
    const user = {
      ...existing,
      name: parsed.name,
      phone: parsed.phone,
    };
    writeStored(
      USERS_KEY,
      users.map((item) => (item.id === user.id ? user : item)),
    );
    return { user };
  }

  const user: AppUser = {
    id: createId(),
    name: parsed.name,
    email: parsed.email,
    phone: parsed.phone,
    created_at: new Date().toISOString(),
  };

  writeStored(USERS_KEY, [...users, user]);
  return { user };
}

export async function submitFeedback(input: FeedbackInput): Promise<{ ok: true }> {
  const parsed = feedbackSchema.parse(input);
  const feedback = readStored<Array<FeedbackInput & { id: string; created_at: string }>>(
    FEEDBACK_KEY,
    [],
  );

  writeStored(FEEDBACK_KEY, [
    {
      ...parsed,
      id: createId(),
      created_at: new Date().toISOString(),
    },
    ...feedback,
  ]);

  return { ok: true };
}
