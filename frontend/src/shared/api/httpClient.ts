const BASE_URL: string = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

// Demo only: the header's user switcher stands in for login.
// TODO: replace with the logged-in user's token.
// Stored per browser tab, so two tabs can act as two different users.
const USER_KEY = "demoUserId";
export const CURRENT_USER_ID = sessionStorage.getItem(USER_KEY) ?? "u1";

export function switchDemoUser(userId: string) {
  sessionStorage.setItem(USER_KEY, userId);
  window.location.reload();
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type QueryParams = Record<string, string | number | undefined>;

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH";
  query?: QueryParams;
  body?: unknown;
  signal?: AbortSignal;
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", query = {}, body, signal } = options;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) params.set(key, String(value));
  }
  const queryString = params.size ? `?${params}` : "";

  const response = await fetch(`${BASE_URL}${path}${queryString}`, {
    method,
    signal,
    headers: {
      "X-User-Id": CURRENT_USER_ID,
      ...(body !== undefined && { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new ApiError(response.status, error?.message ?? `Request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}
