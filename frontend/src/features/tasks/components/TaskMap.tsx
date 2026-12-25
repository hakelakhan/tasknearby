import { useState } from "react";
import BaseMap from "../../../shared/map/BaseMap";
import RouteLine from "../../../shared/map/RouteLine";
import type { MapMarker, RouteInfo } from "../../../shared/map/types";
import type { TaskLocation } from "../types";

interface TaskMapProps {
  pickup: TaskLocation | null;
  drop: TaskLocation | null;
}

/** A task's pickup, drop and route. */
function TaskMap({ pickup, drop }: TaskMapProps) {
  const [route, setRoute] = useState<RouteInfo | null>(null);

  const markers: MapMarker[] = [];
  if (pickup) markers.push({ id: "pickup", position: pickup, title: pickup.label, glyph: "P" });
  if (drop) markers.push({ id: "drop", position: drop, title: drop.label, color: "#ef4444", glyph: "D" });

  return (
    <div className="order-1 lg:order-2">
      <div className="relative h-64 overflow-hidden rounded-2xl border border-slate-200 bg-violet-50 sm:h-80 lg:h-full lg:min-h-[560px]">
        <div className="absolute inset-0">
          <BaseMap markers={markers} fitTo={markers.map((m) => m.position)}>
            {pickup && drop && <RouteLine origin={pickup} destination={drop} onResult={setRoute} />}
          </BaseMap>
        </div>
        {pickup && drop && route && (
          <div className="absolute left-3 top-3 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-md">
            {(route.distanceMeters / 1000).toFixed(1)} km · {Math.round(route.durationMillis / 60000)} min
          </div>
        )}
      </div>
    </div>
  );
}

export default TaskMap;
