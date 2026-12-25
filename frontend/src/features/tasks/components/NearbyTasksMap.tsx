import { AdvancedMarker } from "@vis.gl/react-google-maps";
import BaseMap from "../../../shared/map/BaseMap";
import type { LatLng, MapMarker } from "../../../shared/map/types";
import type { NearbyTask } from "../types";

interface NearbyTasksMapProps {
  position: LatLng;
  tasks: NearbyTask[];
  onSelect: (taskId: string) => void;
}

/** The user's position and a pin at each task's pickup point. */
function NearbyTasksMap({ position, tasks, onSelect }: NearbyTasksMapProps) {
  const markers: MapMarker[] = tasks.map((task) => ({
    id: task.id,
    position: task.pickup,
    title: `${task.title} (₹${task.reward})`,
    onClick: () => onSelect(task.id),
  }));

  return (
    <BaseMap markers={markers} fitTo={[position, ...tasks.map((t) => t.pickup)]}>
      <AdvancedMarker position={position} title="You are here">
        <div className="flex h-16 w-16 translate-y-1/2 items-center justify-center rounded-full bg-blue-500/20">
          <div className="h-4 w-4 rounded-full border-2 border-white bg-blue-600 shadow" />
        </div>
      </AdvancedMarker>
    </BaseMap>
  );
}

export default NearbyTasksMap;
