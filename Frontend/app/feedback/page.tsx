import type { Metadata } from "next";
import { Suspense } from "react";
import { FeedbackReviewScreen } from "@/components/FeedbackReviewScreen";
import { PageIntro } from "@/components/PageIntro";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Share your RAHZAR perfume review",
  description: "One-time feedback link for RAHZAR Perfumes customers.",
  path: "/feedback",
  index: false,
});

export default function FeedbackPage() {
  return (
    <>
      <PageIntro
        eyebrow="RAHZAR"
        title="Review"
        text="A private one-time link from our team after your order."
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-5 md:px-8">
        <Suspense fallback={<p className="text-sm text-ink/60">Loading…</p>}>
          <FeedbackReviewScreen />
        </Suspense>
      </div>
    </>
  );
}