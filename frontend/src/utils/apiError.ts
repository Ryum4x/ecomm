import { isAxiosError } from "axios";

/** Turn DRF / network errors into a single message for the UI. */
export function getApiErrorMessage(err: unknown, fallback = "Something went wrong."): string {
  if (!isAxiosError(err)) {
    return fallback;
  }

  if (!err.response) {
    const base = import.meta.env.VITE_API_URL || "http://localhost:8000";
    return `Cannot reach the API at ${base}. Start the backend (see README).`;
  }

  const data = err.response.data;
  if (typeof data === "string") {
    return data;
  }
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (typeof obj.detail === "string") {
      return obj.detail;
    }
    if (Array.isArray(obj.detail) && typeof obj.detail[0] === "string") {
      return obj.detail[0];
    }
    for (const key of [
      "non_field_errors",
      "username",
      "password",
      "password_confirm",
      "email",
    ]) {
      const val = obj[key];
      if (Array.isArray(val) && typeof val[0] === "string") {
        return val[0];
      }
      if (typeof val === "string") {
        return val;
      }
    }
  }

  return fallback;
}
