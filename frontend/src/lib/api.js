import { getClientId } from "./clientId";

const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

/** Thin fetch wrapper: JSON or FormData in, unwrapped `data` out. */
export async function api(path, { method = "GET", body, signal } = {}) {
  const isForm = body instanceof FormData;
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      signal,
      headers: { "X-Client-Id": getClientId(), ...(body && !isForm && { "Content-Type": "application/json" }) },
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
  } catch {
    throw new ApiError("Can't reach the server. Is the backend running?", 0);
  }
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(json?.message || "Something went wrong", res.status, json?.errors);
  return json.data;
}
