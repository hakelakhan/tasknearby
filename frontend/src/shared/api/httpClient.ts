const BASE_URL: string = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

// TODO: replace with the logged-in user's token once login is wired up.
// The mock server reads this header to know who is calling.
export const CURRENT_USER_ID = "u1";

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
  method?: "GET" | "POST" | "PATCH";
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
