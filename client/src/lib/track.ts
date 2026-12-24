import { API_BASE } from "./api";

const VISITOR_KEY = "sv_visitor_id";

/** Anonymous, persistent visitor id used only for counting unique visits. */
export function getVisitorId(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.localStorage.getItem(VISITOR_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) return existing;
    const random =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    const id = random.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
    window.localStorage.setItem(VISITOR_KEY, id);
    return id;
  } catch {
    return "";
  }
}

export interface TrackPayload {
  type: "pageview" | "estimate_attempt";
  path?: string;
  referrer?: string;
  details?: string;
  amount?: number;
}

export function trackEvent(payload: TrackPayload): void {
  if (typeof window === "undefined") return;
  const visitorId = getVisitorId();
  if (!visitorId) return;

  const body = JSON.stringify({
    type: payload.type,
    visitorId,
    path: payload.path ?? window.location.pathname,
    referrer: payload.referrer ?? document.referrer ?? "",
    details: payload.details ?? "",
    amount: payload.amount ?? 0,
  });

  try {
    void fetch(`${API_BASE}/public/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
      cache: "no-store",
    }).catch(() => {
      // Analytics must never break the site.
    });
  } catch {
    // Ignore network failures.
  }
}
