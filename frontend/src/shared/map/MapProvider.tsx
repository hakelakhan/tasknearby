import type { ReactNode } from "react";
import { APIProvider } from "@vis.gl/react-google-maps";
import { GOOGLE_MAPS_API_KEY, isMapsConfigured } from "./config";

/** Loads the Google Maps script once for the whole app. */
function MapProvider({ children }: { children: ReactNode }) {
  // Without a key we skip loading Google; map components show a notice instead.
  if (!isMapsConfigured) return children;

  return <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>{children}</APIProvider>;
}

export default MapProvider;
