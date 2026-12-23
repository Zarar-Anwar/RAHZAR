import { siteConfig } from "@/config/site";

function apiBase() {
  const base = siteConfig.orderApiUrl?.trim() || "";
  if (base) return base.replace(/\/$/, "");
  if (typeof window !== "undefined") return window.location.origin;
  return "";
}

export type FeedbackInviteInfo = {
  valid: boolean;
  used?: boolean;
  error?: string;
  product?: { id: string; brand: string; name: string };
  customerName?: string;
};

export async function fetchFeedbackInvite(token: string): Promise<FeedbackInviteInfo> {
  const response = await fetch(`${apiBase()}/api/feedback/invite/${encodeURIComponent(token)}`, {
    cache: "no-store",
  });
  const body = (await response.json().catch(() => ({}))) as FeedbackInviteInfo;
  if (!response.ok && !body.error) {
    return { valid: false, error: "This review link is not valid." };
  }
  return body;
}

export async function submitFeedbackInvite(
  token: string,
  payload: { authorName: string; rating: number; body: string },
): Promise<{ ok?: boolean; error?: string }> {
  const response = await fetch(`${apiBase()}/api/feedback/invite/${encodeURIComponent(token)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      author_name: payload.authorName,
      rating: payload.rating,
      body: payload.body,
    }),
  });
  const data = (await response.json().catch(() => null)) as { error?: string } | null;
  if (!response.ok) return { error: data?.error || "Could not send your review." };
  return { ok: true };
}