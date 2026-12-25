import { request } from "../../../shared/api/httpClient";
import type {
  CreateTaskPayload,
  NearbyTask,
  NearbyTasksQuery,
  Task,
  TaskStatus,
  UpdateTaskPayload,
  UserTaskFilter,
} from "../types";

const taskPath = (taskId: string) => `/tasks/${encodeURIComponent(taskId)}`;

const action = (taskId: string, name: string, body?: unknown) =>
  request<Task>(`${taskPath(taskId)}/${name}`, { method: "POST", body });

export const taskService = {
  createTask: (payload: CreateTaskPayload) =>
    request<Task>("/tasks", { method: "POST", body: payload }),

  /** Open tasks by other users, nearest first. */
  getNearbyTasks: ({ lat, lng, radiusKm = 5, type }: NearbyTasksQuery, signal?: AbortSignal) =>
    request<NearbyTask[]>("/tasks/nearby", { query: { lat, lng, radiusKm, type }, signal }),

  getTaskById: (taskId: string, signal?: AbortSignal) =>
    request<Task>(taskPath(taskId), { signal }),

  /**
   * filter = "created":   tasks the user posted
   *          "accepted":  tasks the user currently holds or has completed
   *          "abandoned": tasks the user accepted and then gave up
   */
  getUserTasks: (userId: string, filter: UserTaskFilter, status?: TaskStatus, signal?: AbortSignal) =>
    request<Task[]>(`/users/${encodeURIComponent(userId)}/tasks`, {
      query: { filter, status },
      signal,
    }),

  /** Creator only, while the task is still open. */
  updateTask: (taskId: string, changes: UpdateTaskPayload) =>
    request<Task>(taskPath(taskId), { method: "PATCH", body: changes }),

  acceptTask: (taskId: string) => action(taskId, "accept"),
  startTask: (taskId: string) => action(taskId, "start"),
  completeTask: (taskId: string) => action(taskId, "complete"),
  abandonTask: (taskId: string, reason?: string) => action(taskId, "abandon", { reason }),
  cancelTask: (taskId: string, reason?: string) => action(taskId, "cancel", { reason }),
};
