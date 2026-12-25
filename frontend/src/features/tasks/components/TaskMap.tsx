import { useState, type Dispatch, type SetStateAction } from "react";
import BaseMap from "../../../shared/map/BaseMap";
import RouteLine from "../../../shared/map/RouteLine";
import { isMapsConfigured } from "../../../shared/map/config";
import type { LatLng, MapMarker, RouteInfo } from "../../../shared/map/types";
import { useReverseGeocode } from "../../../shared/map/useReverseGeocode";
import type { TaskLocation } from "../types";

type Field = "pickup" | "drop";
type SetLocation = Dispatch<SetStateAction<TaskLocation | null>>;

interface TaskMapProps {
  pickup: TaskLocation | null;
  drop: TaskLocation | null;
  /** Pass both setters to let the user choose locations on the map. Omit for read-only. */
  onPickupChange?: SetLocation;
  onDropChange?: SetLocation;
}

/** A task's pickup, drop and route. */
function TaskMapView({
  pickup,
  drop,
  onPickupChange,
  onDropChange,
  lookUpAddress,
}: TaskMapProps & { lookUpAddress?: (position: LatLng) => Promise<string | null> }) {
  const [route, setRoute] = useState<RouteInfo | null>(null);
  const [chosen, setChosen] = useState<Field | null>(null);

  const editable = !!(onPickupChange && onDropChange);
  // Unless the user chose a button, fill pickup first, then drop.
  const target: Field = chosen ?? (pickup ? "drop" : "pickup");

  const place = async (field: Field, position: LatLng) => {
    const setLocation = field === "pickup" ? onPickupChange : onDropChange;
    if (!setLocation) return;

    // Show the pin at once, then swap in the address when it arrives.
    const pinned: TaskLocation = {
      ...position,
      label: `Pinned location (${position.lat.toFixed(5)}, ${position.lng.toFixed(5)})`,
    };
    setLocation(pinned);

    const label = await lookUpAddress?.(position);
    // Ignore the answer if the field has changed in the meantime.
    if (label) setLocation((current) => (current === pinned ? { ...pinned, label } : current));
  };

  const handleMapClick = (position: LatLng) => {
    const other = target === "pickup" ? drop : pickup;
    // Move on to the empty field; otherwise keep adjusting this one.
    setChosen(other ? target : null);
    place(target, position);
  };

  const markers: MapMarker[] = [];
  if (pickup) {
    markers.push({
      id: "pickup",
      position: pickup,
      title: pickup.label,
      glyph: "P",
      onDragEnd: editable ? (position) => place("pickup", position) : undefined,
    });
  }
  if (drop) {
    markers.push({
      id: "drop",
      position: drop,
      title: drop.label,
      color: "#ef4444",
      glyph: "D",
      onDragEnd: editable ? (position) => place("drop", position) : undefined,
    });
  }

  return (
    <div className="order-1 lg:order-2">
      <div className="relative h-64 overflow-hidden rounded-2xl border border-slate-200 bg-violet-50 sm:h-80 lg:h-full lg:min-h-[560px]">
        <div className="absolute inset-0">
          <BaseMap
            markers={markers}
            fitTo={markers.map((m) => m.position)}
            onClick={editable ? handleMapClick : undefined}
            cursor={editable ? "crosshair" : undefined}
          >
            {pickup && drop && <RouteLine origin={pickup} destination={drop} onResult={setRoute} />}
          </BaseMap>
        </div>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-2">
          {editable && isMapsConfigured && (
            <div className="pointer-events-auto flex gap-1 rounded-full bg-white p-1 shadow-md">
              {(["pickup", "drop"] as const).map((field) => (
                <button
                  key={field}
                  type="button"
                  aria-pressed={target === field}
                  onClick={() => setChosen(field)}
                  className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                    target === field ? "bg-violet-600 text-white" : "text-slate-700"
                  }`}
                >
                  Set {field}
                </button>
              ))}
            </div>
          )}
          {pickup && drop && route && (
            <div className="rounded-xl bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-md">
              {(route.distanceMeters / 1000).toFixed(1)} km · {Math.round(route.durationMillis / 60000)} min
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function GeocodingTaskMap(props: TaskMapProps) {
  const lookUpAddress = useReverseGeocode();
  return <TaskMapView {...props} lookUpAddress={lookUpAddress} />;
}

function TaskMap(props: TaskMapProps) {
  // The Google hooks only work when the Maps script is being loaded.
  return isMapsConfigured ? <GeocodingTaskMap {...props} /> : <TaskMapView {...props} />;
}

export default TaskMap;
