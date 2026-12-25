import { request } from "../../shared/api/httpClient";
import type { LatLng } from "../../shared/map/types";

export interface VolunteerLocation extends LatLng {
  volunteerId: string;
  updatedAt: string;
}

const path = (taskId: string) => `/tasks/${encodeURIComponent(taskId)}/location`;

export const trackingService = {
  /** Null until the current volunteer has shared a position. */
  getLocation: (taskId: string, signal?: AbortSignal) =>
    request<VolunteerLocation | null>(path(taskId), { signal }),

  /** Volunteer only. */
  updateLocation: (taskId: string, position: LatLng) =>
    request<VolunteerLocation>(path(taskId), { method: "PUT", body: position }),
};
