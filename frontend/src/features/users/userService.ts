import { request } from "../../shared/api/httpClient";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  rating: number;
  stats: { tasksCompleted: number; totalEarnings: number };
}

export type ProfileChanges = Pick<UserProfile, "name" | "email" | "phone">;

export const userService = {
  getMe: (signal?: AbortSignal) => request<UserProfile>("/users/me", { signal }),
  updateMe: (changes: ProfileChanges) =>
    request<UserProfile>("/users/me", { method: "PATCH", body: changes }),
};
