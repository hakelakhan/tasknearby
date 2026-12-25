import type { MapLocation } from "../../shared/map/types";

export const TASK_TYPES = ["Shopping", "Delivery", "Assistance"] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export type TaskLocation = MapLocation;

export interface CreateTaskPayload {
  type: TaskType;
  title: string;
  description: string;
  reward: number;
  pickup: TaskLocation;
  drop: TaskLocation;
}

export type TaskStatus = "open" | "accepted" | "in_progress" | "completed" | "cancelled";

export type UserTaskFilter = "created" | "accepted" | "abandoned";

export interface UserSummary {
  id: string;
  name: string;
  rating: number;
  phone?: string;
}

/** One volunteer's attempt at a task. A task keeps every attempt. */
export interface TaskAssignment {
  volunteer: UserSummary;
  outcome: "active" | "completed" | "abandoned" | "cancelled";
  acceptedAt: string;
  startedAt: string | null;
  endedAt: string | null;
  abandonReason: string | null;
}

export interface Task extends CreateTaskPayload {
  id: string;
  status: TaskStatus;
  createdBy: UserSummary;
  /** Current volunteer, or the one who completed it. Null while open. */
  acceptedBy: UserSummary | null;
  assignments: TaskAssignment[];
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
}

export interface NearbyTask extends Task {
  /** From the searched point to the pickup. */
  distanceKm: number;
}

export interface NearbyTasksQuery {
  lat: number;
  lng: number;
  radiusKm?: number;
  type?: TaskType;
}

export type UpdateTaskPayload = Partial<CreateTaskPayload>;
