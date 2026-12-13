import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy | Do It With AI Tools",
  description:
    "Transparent 14-day refund policy, self-serve subscription cancellation, and Paddle Customer Portal invoice access for Do It With AI Studio plans.",
  alternates: { canonical: "https://doitwithai.tools/refund-policy" },
};

export default function RefundPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        Refund &amp; Cancellation Policy
      </h1>
      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
        Last updated: December 13, 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            1. Merchant of Record (Paddle)
          </h2>
          <p>
            All paid subscriptions for <strong>Do It With AI Studio</strong> (Starter, Pro, and
            Agency plans), operated by <strong>Sufian Mustafa</strong> (sole proprietor of{" "}
            <Link href="/" className="font-semibold text-[#5271FF] underline">
              doitwithai.tools
            </Link>
            ), are processed by <strong>Paddle.com</strong> as our authorized Merchant of Record.
            Paddle handles payment processing, PDF tax invoices, global sales tax/VAT compliance,
            fraud screening, and refund issuance.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            2. 14-Day Refund Window
          </h2>
          <p>
            In accordance with Paddle&apos;s Buyer Terms, you may request a full refund within{" "}
            <strong>14 calendar days</strong> of your initial subscription purchase or renewal
            transaction. To request a refund, email{" "}
            <a
              href="mailto:support@doitwithai.tools"
              className="font-semibold text-[#5271FF] underline"
            >
              support@doitwithai.tools
            </a>{" "}
            with your Paddle order or invoice number, or reply directly to your Paddle receipt
            email. Approved refunds are processed back to your original payment method by Paddle
            (typically appearing within 5–10 business days depending on your bank).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            3. Self-Serve Cancellation &amp; Invoice History
          </h2>
          <p>
            You may cancel your subscription, update your payment method, or download past PDF
            invoices at any time by clicking <strong>Manage Billing &amp; Invoices</strong> inside
            your{" "}
            <Link href="/studio/usage" className="font-semibold text-[#5271FF] underline">
              Studio Plan &amp; Usage
            </Link>{" "}
            dashboard (powered by the hosted Paddle Customer Portal), or via the billing management
            link in your Paddle receipt email. Cancellation stops future renewals immediately while
            keeping your paid access active through the end of your current billing period.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            4. Exceptions &amp; Policy Abuse
          </h2>
          <p>
            Accounts suspended or terminated for violating our{" "}
            <Link href="/terms-and-conditions" className="font-semibold text-[#5271FF] underline">
              Acceptable Use Policy
            </Link>{" "}
            (such as illegal content generation, fraud, or automated quota abuse) are not eligible
            for refunds, except where required by mandatory consumer protection law or Paddle&apos;s
            Buyer Terms.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            5. Contact &amp; Billing Support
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
