import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy | Do It With AI Tools",
  description:
    "Transparent 14-day refund policy and 1-click subscription cancellation terms for Do It With AI Studio plans processed by Paddle.",
  alternates: { canonical: "https://doitwithai.tools/refund-policy" },
};

export default function RefundPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        Refund &amp; Cancellation Policy
      </h1>
      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
        Last updated: December 12, 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            1. Merchant of Record (Paddle)
          </h2>
          <p>
            All paid subscriptions for Do It With AI Studio (Starter, Pro, and Agency plans) are
            processed by <strong>Paddle.com</strong> as our authorized Merchant of Record. Paddle
            handles payment processing, invoicing, sales tax/VAT compliance, and refund issuance.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            2. 14-Day Refund Window
          </h2>
          <p>
            In accordance with Paddle&apos;s Buyer Terms, you may request a full refund within{" "}
            <strong>14 calendar days</strong> of your initial subscription purchase or renewal
            transaction. To request a refund, contact our support team with your Paddle order or
            invoice number, or reply directly to your Paddle receipt email.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            3. Self-Serve Subscription Cancellation
          </h2>
          <p>
            You may cancel your subscription at any time from your{" "}
            <Link href="/studio/usage" className="font-semibold text-[#5271FF] underline">
              Studio Plan &amp; Usage
            </Link>{" "}
            dashboard or via the billing management link in your Paddle receipt email. Cancellation
            stops future renewals immediately while keeping your paid access active through the end
            of your current billing period.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            4. Contact &amp; Billing Support
          </h2>
          <p>
            For any billing, invoice, or refund questions, email{" "}
            <a
              href="mailto:support@doitwithai.tools"
              className="font-semibold text-[#5271FF] underline"
            >
              support@doitwithai.tools
            </a>
            . We respond to all billing requests within 1–2 business days.
          </p>
        </section>
      </div>
    </main>
  );
}
