import { useEffect, useRef, useState } from "react";
import type { LatLng } from "../../shared/map/types";
import { trackingService } from "./trackingService";

export type ShareMode = "off" | "gps" | "simulate";

/**
 * Sends the volunteer's position while the tracking screen is open.
 * "simulate" walks in a straight line to the target, for demos on a desk.
 */
export function useShareLocation(taskId: string, target: LatLng, current: LatLng | null) {
  const [mode, setMode] = useState<ShareMode>("off");
  const [error, setError] = useState("");
  const latest = useRef(current);
  useEffect(() => {
    latest.current = current;
  }, [current]);
  const { lat, lng } = target;

  useEffect(() => {
    if (mode === "off") return;
    const send = (position: LatLng) => {
      latest.current = position;
      trackingService.updateLocation(taskId, position).then(
        () => setError(""),
        (e: Error) => setError(e.message),
      );
    };

    if (mode === "gps") {
      const watch = navigator.geolocation.watchPosition(
        ({ coords }) => send({ lat: coords.latitude, lng: coords.longitude }),
        () => setError("Could not get your location. Check your browser permission."),
        { enableHighAccuracy: true },
      );
      return () => navigator.geolocation.clearWatch(watch);
    }

    // Start about 1.5 km from the target if there's no position yet.
    const from = latest.current ?? { lat: lat - 0.01, lng: lng - 0.01 };
    const STEPS = 15;
    let step = 0;
    send(from);
    const timer = setInterval(() => {
      step += 1;
      const t = step / STEPS;
      send({ lat: from.lat + (lat - from.lat) * t, lng: from.lng + (lng - from.lng) * t });
      if (step >= STEPS) {
        clearInterval(timer);
        setMode("off");
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [mode, taskId, lat, lng]);

  return { mode, setMode, error };
}
