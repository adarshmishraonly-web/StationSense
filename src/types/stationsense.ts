export type FacilityType = "Lounge" | "Locker" | "Washroom" | "Seating";

export type Facility = {
  id: string;
  station_id: string;
  type: FacilityType;
  name: string;
  total_capacity: number;
  available_units: number;
  price: number;
  distance_m: number;
  lat: number;
  lng: number;
  updated_at: string;
};

export type Station = {
  id: string;
  name: string;
  code: string;
  city: string;
  lat: number;
  lng: number;
};

export type CrowdLevel = "Low" | "Medium" | "High";

export type StationDetail = {
  station: Station | null;
  facilities: Facility[];
  crowd: CrowdLevel;
};

export type AppUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  created_at?: string;
};

export type RegisterUserInput = {
  name: string;
  email: string;
  phone: string;
};

export type FeedbackInput = {
  message: string;
  rating: number;
  userId?: string | null;
};

export type LostFoundKind = "lost" | "found";

export type LostFoundStatus = "Lost" | "Found" | "Claimed" | "Under Verification";

export type LFItem = {
  id: string;
  kind: LostFoundKind;
  item_name: string;
  item_type: string;
  description: string;
  image_url: string | null;
  station_id: string | null;
  station_name: string | null;
  platform: string | null;
  coach: string | null;
  location_note: string | null;
  contact_info: string;
  occurred_at: string;
  status: LostFoundStatus;
  lat: number | null;
  lng: number | null;
  created_at: string;
};

export type ReportLostFoundInput = {
  kind: LostFoundKind;
  item_name: string;
  item_type: string;
  description: string;
  image_url?: string | null;
  station_id?: string | null;
  platform?: string | null;
  coach?: string | null;
  location_note?: string | null;
  contact_info: string;
  occurred_at?: string;
};

export type ReportLostFoundResult = {
  item: LFItem;
  matches: LFItem[];
};
