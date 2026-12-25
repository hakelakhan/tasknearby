export const GOOGLE_MAPS_API_KEY: string =
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? "";

export const GOOGLE_MAPS_MAP_ID: string =
  import.meta.env.VITE_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID";

export const isMapsConfigured =
  GOOGLE_MAPS_API_KEY !== "" && GOOGLE_MAPS_API_KEY !== "YOUR_GOOGLE_MAPS_API_KEY";

export const DEFAULT_CENTER = { lat: 18.4088, lng: 76.5604 }; // Latur
export const DEFAULT_ZOOM = 13;
export const SEARCH_REGION_CODES = ["in"];
