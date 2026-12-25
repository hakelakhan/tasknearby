import { useCallback } from "react";
import { useMapsLibrary } from "@vis.gl/react-google-maps";
import type { LatLng } from "./types";

/** Returns a function that looks up the address at a point (null if unavailable). */
export function useReverseGeocode() {
  const geocoding = useMapsLibrary("geocoding");

  return useCallback(
    async (position: LatLng): Promise<string | null> => {
      if (!geocoding) return null;
      try {
        const { results } = await new geocoding.Geocoder().geocode({ location: position });
        return results[0]?.formatted_address ?? null;
      } catch (error) {
        console.error("Address lookup failed", error);
        return null;
      }
    },
    [geocoding],
  );
}
