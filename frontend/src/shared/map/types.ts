export interface LatLng {
  lat: number;
  lng: number;
}

export interface MapLocation extends LatLng {
  label: string;
}

export interface MapMarker {
  id: string;
  position: LatLng;
  title?: string;
  color?: string;
  glyph?: string;
  onClick?: () => void;
  /** Providing this makes the marker draggable. */
  onDragEnd?: (position: LatLng) => void;
}

export interface RouteInfo {
  distanceMeters: number;
  durationMillis: number;
}
