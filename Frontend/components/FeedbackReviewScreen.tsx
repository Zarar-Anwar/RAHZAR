"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  fetchFeedbackInvite,
  submitFeedbackInvite,
  type FeedbackInviteInfo,
} from "@/lib/feedback-api";

export function FeedbackReviewScreen() {
  const searchParams = useSearchParams();
  const token = searchParams.get("t")?.trim() || "";
  const [invite, setInvite] = useState<FeedbackInviteInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) {
      setInvite({ valid: false, error: "Missing review link." });
      setLoading(false);
      return;
    }
    let cancelled = false;
    fetchFeedbackInvite(token)
      .then((info) => {
        if (!cancelled) {
          setInvite(info);
          if (info.customerName) setAuthorName(info.customerName);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!token) return;
    setSubmitError("");
    const result = await submitFeedbackInvite(token, {
      authorName: authorName.trim(),
      rating,
      body: body.trim(),
    });
    if (result.error) {
      setSubmitError(result.error);
      return;
    }
    setDone(true);
  }

  if (loading) {
    return <p className="text-sm text-ink/60">Opening your review link…</p>;
  }

  if (done) {
    return (
      <div className="surface-panel max-w-lg p-8 text-center">
        <p className="eyebrow">Thank you</p>
        <h1 className="title-serif mt-3 text-4xl">Review received</h1>
        <p className="mt-4 text-sm leading-7 text-ink/70">
          Your words help others discover RAHZAR. This link has now been closed.
        </p>
        <Link href="/shop" className="btn-gold mt-8 inline-block">
          Back to the shop
        </Link>
      </div>
    );
  }

  if (!invite?.valid) {
    return (
      <div className="surface-panel max-w-lg p-8">
        <p className="eyebrow">Review link</p>
        <h1 className="title-serif mt-3 text-3xl">
          {invite?.used ? "Already submitted" : "Link not available"}
        </h1>
        <p className="mt-4 text-sm leading-7 text-ink/70">
          {invite?.used
            ? "A review was already sent using this one-time link. Thank you."
            : invite?.error || "This link is invalid or has expired."}
        </p>
        <Link href="/" className="btn-line mt-8 inline-block">
          Home
        </Link>
      </div>
    );
  }

  const product = invite.product!;

  return (
    <form onSubmit={submit} className="surface-panel max-w-xl p-6 sm:p-8">
      <p className="eyebrow">Your experience</p>
      <h1 className="title-serif mt-3 text-3xl sm:text-4xl">
        {product.brand} {product.name}
      </h1>
      <p className="mt-3 text-sm leading-7 text-ink/65">
        Share an honest note about the scent, longevity, or how it wears. This form works once only.
      </p>
      <div className="gold-rule mt-6 max-w-[8rem]" />

      <label className="mt-6 block" htmlFor="authorName">
        <span className="label">Your name</span>
        <input
          id="authorName"
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          className="field"
          autoComplete="name"
          required
        />
      </label>

      <fieldset className="mt-5">
        <legend className="label">Rating</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {[5, 4, 3, 2, 1].map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={rating === value}
              onClick={() => setRating(value)}
              className={`size-pill min-w-[3.5rem] ${rating === value ? "size-pill-active" : ""}`}
            >
              {value}★
            </button>
          ))}
        </div>
      </fieldset>

      <label className="mt-5 block" htmlFor="reviewBody">
        <span className="label">Your review</span>
        <textarea
          id="reviewBody"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={5}
          className="field resize-y"
          required
          minLength={12}
          placeholder="What did you think of this fragrance?"
        />
      </label>

      <button type="submit" className="btn-gold mt-6 w-full sm:w-auto">
        Submit review
      </button>
      {submitError ? <p className="mt-3 text-sm text-danger">{submitError}</p> : null}
    </form>
  );
}