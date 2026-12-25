import { useEffect, type ReactNode } from "react";
import {
  AdvancedMarker,
  APILoadingStatus,
  Map,
  Pin,
  useApiLoadingStatus,
  useMap,
} from "@vis.gl/react-google-maps";
import { DEFAULT_CENTER, DEFAULT_ZOOM, GOOGLE_MAPS_MAP_ID, isMapsConfigured } from "./config";
import type { LatLng, MapMarker } from "./types";

interface BaseMapProps {
  markers?: MapMarker[];
  /** The camera moves to show these points whenever they change. */
  fitTo?: LatLng[];
  onClick?: (position: LatLng) => void;
  /** Extra layers, e.g. <RouteLine />. */
  children?: ReactNode;
}

function FitTo({ points }: { points: LatLng[] }) {
  const map = useMap();
  // A string key, so a new array with the same points doesn't reset the camera.
  const key = JSON.stringify(points.map(({ lat, lng }) => [lat, lng]));

  useEffect(() => {
    if (!map) return;
    const coords: [number, number][] = JSON.parse(key);
    if (coords.length === 0) return;

    if (coords.length === 1) {
      map.panTo({ lat: coords[0][0], lng: coords[0][1] });
      map.setZoom(15);
      return;
    }

    const bounds = new google.maps.LatLngBounds();
    coords.forEach(([lat, lng]) => bounds.extend({ lat, lng }));
    map.fitBounds(bounds, 64);
  }, [map, key]);

  return null;
}

function Notice({ message }: { message: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center p-6 text-center text-sm text-slate-500">
      {message}
    </div>
  );
}

function LoadedMap({ markers = [], fitTo = [], onClick, children }: BaseMapProps) {
  const status = useApiLoadingStatus();

  if (status === APILoadingStatus.AUTH_FAILURE || status === APILoadingStatus.FAILED) {
    return <Notice message="Google Maps could not load. Check the API key and its restrictions." />;
  }

  return (
    <Map
      mapId={GOOGLE_MAPS_MAP_ID}
      defaultCenter={DEFAULT_CENTER}
      defaultZoom={DEFAULT_ZOOM}
      gestureHandling="cooperative"
      streetViewControl={false}
      mapTypeControl={false}
      onClick={(e) => e.detail.latLng && onClick?.(e.detail.latLng)}
    >
      {markers.map((m) => (
        <AdvancedMarker key={m.id} position={m.position} title={m.title} onClick={m.onClick}>
          <Pin
            background={m.color ?? "#5b3df5"}
            borderColor="#ffffff"
            glyphColor="#ffffff"
            glyph={m.glyph}
          />
        </AdvancedMarker>
      ))}
      <FitTo points={fitTo} />
      {children}
    </Map>
  );
}

/** Generic map that fills its parent. Knows nothing about tasks. */
function BaseMap(props: BaseMapProps) {
  if (!isMapsConfigured) {
    return <Notice message="Add VITE_GOOGLE_MAPS_API_KEY to .env.local to see the map." />;
  }
  return <LoadedMap {...props} />;
}

export default BaseMap;
