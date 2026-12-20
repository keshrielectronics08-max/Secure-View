import { cache } from "react";
import type { Settings } from "./types";

const SERVER_API_BASE =
  process.env.API_URL?.replace(/\/$/, "") ||
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:4000/api";

/**
 * Server-side API fetch for React Server Components.
 * Returns null on any failure so pages can render gracefully.
 */
export async function serverGet<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${SERVER_API_BASE}${path}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export const getSettings = cache(() => serverGet<Settings>("/public/settings"));
