export type Mood = "healing" | "modern" | "retro" | "family" | "experimental" | "classic" | "outdoor" | "minimal";

export interface Event {
  id: string;
  title: string;
  description?: string;
  venue?: string;
  startsAt: string;
  endsAt?: string;
  lat: string;
  lng: string;
  moods: Mood[];
  imageUrl?: string;
  source: "feed" | "manual";
  sourceUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Itinerary {
  id: string;
  userId?: string;
  title?: string;
  eventIds: string[];
  mode: "walk" | "drive";
  polyline?: string;
  orderedStops?: string[];
  totalDistance?: string;
  totalDuration?: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
  preferences?: {
    moods: Mood[];
    radius: number;
    notifications: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface KakaoMap {
  setCenter: (latlng: any) => void;
  getCenter: () => any;
  getLevel: () => number;
  setLevel: (level: number) => void;
  getBounds: () => any;
  addOverlayMapTypeId: (type: any) => void;
  removeOverlayMapTypeId: (type: any) => void;
}

export interface KakaoLatLng {
  getLat: () => number;
  getLng: () => number;
}
