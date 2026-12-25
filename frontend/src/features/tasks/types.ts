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
