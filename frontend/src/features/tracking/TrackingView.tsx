import { useState } from "react";
import { AdvancedMarker } from "@vis.gl/react-google-maps";
import BaseMap from "../../shared/map/BaseMap";
import RouteLine from "../../shared/map/RouteLine";
import type { LatLng, MapMarker, RouteInfo } from "../../shared/map/types";
import { CURRENT_USER_ID } from "../../shared/api/httpClient";
import TaskActions from "../tasks/components/TaskActions";
import type { Task } from "../tasks/types";
import { distanceMeters } from "./geo";
import { useShareLocation } from "./useShareLocation";

// Recalculate the road route only after this much movement, to limit billed requests.
const REROUTE_AFTER_METERS = 200;

interface TrackingViewProps {
  task: Task;
  location: LatLng | null;
  onChange: () => void;
}

/** Live view of a task that is accepted or in progress. */
function TrackingView({ task, location, onChange }: TrackingViewProps) {
  const goingToPickup = task.status === "accepted";
  const target = goingToPickup ? task.pickup : task.drop;
  const isVolunteer = task.acceptedBy?.id === CURRENT_USER_ID;
  const { mode, setMode, error } = useShareLocation(task.id, target, location);

  const [routeStart, setRouteStart] = useState(location);
  const [route, setRoute] = useState<RouteInfo | null>(null);
  if (location && (!routeStart || distanceMeters(routeStart, location) > REROUTE_AFTER_METERS)) {
    setRouteStart(location);
  }

  const markers: MapMarker[] = [
    { id: "target", position: target, title: target.label, color: "#ef4444", glyph: goingToPickup ? "P" : "D" },
  ];
  const straight = location ? distanceMeters(location, target) : null;
  const arrived = straight !== null && straight < 50;
  // Without a road route, fall back to straight-line distance.
  const distance = arrived ? straight : (route?.distanceMeters ?? straight);

  let message = "Waiting for the volunteer to share their location...";
  if (location) {
    message = arrived
      ? `Arrived at the ${goingToPickup ? "pickup" : "drop"} location`
      : `On the way to ${goingToPickup ? "pickup" : "drop"} location...`;
  }

  const phone = task.acceptedBy?.phone;
  const contact = isVolunteer ? task.createdBy : task.acceptedBy;
  const contactPhone = isVolunteer ? task.createdBy.phone : phone;

  return (
    <section className="grid gap-4 rounded-3xl border border-white/70 bg-white/70 p-4 shadow-xl shadow-violet-200/40 lg:grid-cols-[1fr_320px] lg:p-6">
      <div className="relative h-72 overflow-hidden rounded-2xl border border-slate-200 bg-violet-50 lg:h-auto lg:min-h-[520px]">
        <div className="absolute inset-0">
          <BaseMap markers={markers} fitTo={location ? [location, target] : [target]}>
            {location && (
              <AdvancedMarker position={location} title="Volunteer">
                <div className="h-5 w-5 translate-y-1/2 rounded-full border-4 border-white bg-blue-600 shadow-md" />
              </AdvancedMarker>
            )}
            {routeStart && !arrived && <RouteLine origin={routeStart} destination={target} onResult={setRoute} />}
          </BaseMap>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <p className="text-lg font-bold text-slate-900">{task.acceptedBy?.name}</p>
          <p className="text-sm text-slate-500">Volunteer • {task.title}</p>
        </div>

        <dl className="grid grid-cols-2 rounded-2xl border border-slate-200 bg-white p-3 text-center">
          <div>
            <dt className="text-xs text-slate-500">ETA</dt>
            <dd className="text-xl font-bold text-slate-900">
              {arrived ? "0 min" : route && location ? `${Math.ceil(route.durationMillis / 60000)} min` : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Distance</dt>
            <dd className="text-xl font-bold text-slate-900">
              {distance !== null ? `${(distance / 1000).toFixed(1)} km` : "—"}
            </dd>
          </div>
        </dl>

        <p role="status" className="rounded-xl bg-violet-50 p-3 text-center text-sm font-semibold text-slate-800">
          {message}
        </p>

        {contactPhone && (
          <div className="grid grid-cols-2 gap-2 text-center text-sm font-semibold text-violet-700">
            <a href={`sms:${contactPhone.replaceAll(" ", "")}`} className="rounded-xl border border-slate-200 bg-white py-2.5">
              💬 Message
            </a>
            <a href={`tel:${contactPhone.replaceAll(" ", "")}`} className="rounded-xl border border-slate-200 bg-white py-2.5">
              📞 Call {contact?.name.split(" ")[0]}
            </a>
          </div>
        )}

        {isVolunteer && (
          <div className="flex flex-col gap-2 rounded-2xl border border-dashed border-slate-300 p-3">
            <p className="text-xs text-slate-500">
              Keep this screen open to share your position. Simulate is for demos.
            </p>
            {mode === "off" ? (
              <div className="grid grid-cols-2 gap-2 text-sm font-semibold">
                <button type="button" onClick={() => setMode("gps")} className="rounded-xl bg-violet-600 py-2 text-white">
                  Share GPS
                </button>
                <button type="button" onClick={() => setMode("simulate")} className="rounded-xl border border-slate-200 bg-white py-2 text-slate-700">
                  Simulate
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => setMode("off")} className="rounded-xl border border-slate-200 bg-white py-2 text-sm font-semibold text-slate-700">
                Stop {mode === "gps" ? "sharing" : "simulation"}
              </button>
            )}
            {error && <p className="text-xs text-red-500">{error}</p>}
          </div>
        )}

        <TaskActions task={task} onChange={onChange} showTrackingLink={false} />
      </div>
    </section>
  );
}

export default TrackingView;
