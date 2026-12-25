import { useEffect } from "react";
import { useMap, useMapsLibrary } from "@vis.gl/react-google-maps";
import type { LatLng, RouteInfo } from "./types";

interface RouteLineProps {
  origin: LatLng;
  destination: LatLng;
  /** Receives distance and time, or null if no route was found. Pass a stable function. */
  onResult?: (info: RouteInfo | null) => void;
}

/** Draws the driving route between two points. Use inside <BaseMap>. */
function RouteLine({ origin, destination, onResult }: RouteLineProps) {
  const map = useMap();
  const routes = useMapsLibrary("routes");
  const { lat: fromLat, lng: fromLng } = origin;
  const { lat: toLat, lng: toLng } = destination;

  useEffect(() => {
    if (!map || !routes) return;
    let cancelled = false;
    let lines: google.maps.Polyline[] = [];

    routes.Route.computeRoutes({
      origin: { lat: fromLat, lng: fromLng },
      destination: { lat: toLat, lng: toLng },
      travelMode: "DRIVING",
      fields: ["path", "distanceMeters", "durationMillis", "viewport"],
    })
      .then(({ routes: found }) => {
        if (cancelled) return;
        const route = found?.[0];
        if (!route) {
          onResult?.(null);
          return;
        }
        lines = route.createPolylines({
          polylineOptions: { strokeColor: "#2563eb", strokeWeight: 5 },
        });
        lines.forEach((line) => line.setMap(map));
        // Only zoom out if part of the route is off screen.
        const area = route.viewport;
        const view = map.getBounds();
        if (area && !(view?.contains(area.getNorthEast()) && view.contains(area.getSouthWest()))) {
          map.fitBounds(area, 64);
        }
        onResult?.({
          distanceMeters: route.distanceMeters ?? 0,
          durationMillis: route.durationMillis ?? 0,
        });
      })
      .catch((error) => {
        console.error("Route request failed", error);
        if (!cancelled) onResult?.(null);
      });

    return () => {
      cancelled = true;
      lines.forEach((line) => line.setMap(null));
    };
  }, [map, routes, fromLat, fromLng, toLat, toLng, onResult]);

  return null;
}

export default RouteLine;
