import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | Do It With AI Tools",
  description:
    "How Do It With AI Tools collects, stores, and protects your account data, Studio workspace content, Paddle billing metadata, and 30-day opt-out AI quality logs.",
  alternates: { canonical: "https://doitwithai.tools/privacy" },
};

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        Privacy Policy
      </h1>
      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
        Last updated: December 13, 2026
      </p>

      <div className="mt-8 space-y-7 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            1. Who We Are (Data Controller)
          </h2>
          <p>
            <strong>Do It With AI Tools</strong> (
            <Link href="/" className="font-semibold text-[#5271FF] underline">
              https://doitwithai.tools
            </Link>
            ) is operated by <strong>Sufian Mustafa</strong> (sole proprietor). This Privacy Policy
            explains what personal data we collect, why we collect it, how long we keep it, and the
            privacy rights you have under applicable laws including the GDPR, UK GDPR, and CCPA.
            For any privacy request, contact{" "}
            <a
              href="mailto:support@doitwithai.tools"
              className="font-semibold text-[#5271FF] underline"
            >
              support@doitwithai.tools
            </a>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            2. Information We Collect &amp; Why
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>Account &amp; Authentication Data:</strong> When you sign in via Google
              OAuth, we receive your name, email address, profile avatar, and unique account
              identifier to create and secure your workspace (<em>Legal basis: Contract performance</em>).
            </li>
            <li>
              <strong>User Workspace Content:</strong> When you use Do It With AI Studio, we store
              the projects you create—including connected website URLs, Brand DNA profiles, keyword
              research clusters, article briefs and drafts, social media posts, SEO audit reports,
              and Studio Copilot conversations—so you can revisit, edit, and export your work across
              sessions (<em>Legal basis: Contract performance</em>).
            </li>
            <li>
              <strong>Billing &amp; Subscription Metadata:</strong> All payments are processed by{" "}
              <strong>Paddle.com</strong> as our Merchant of Record. We do{" "}
              <strong>not</strong> collect or store your credit card numbers or bank details. We
              store only your subscription tier, billing cycle, renewal dates, and Paddle customer
              and subscription identifiers to unlock plan quotas and provide access to your Paddle
              Customer Portal (<em>Legal basis: Contract performance &amp; legal obligation</em>).
            </li>
            <li>
              <strong>Security, Rate-Limiting &amp; Moderation Signals:</strong> We process basic
              technical metadata (IP-derived rate-limit keys, error telemetry, and safety filter
              violation metadata) to prevent abuse, enforce quotas, and keep the platform compliant
              with our Acceptable Use Policy (<em>Legal basis: Legitimate interest &amp; legal compliance</em>).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            3. AI Processing, Quality Logging &amp; No Model Training
          </h2>
          <p>
            To generate content and run analyses, your prompts and relevant workspace context are
            transmitted securely to our third-party AI inference providers (Google Gemini API and
            Groq API) strictly to fulfill your request.
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>No Foundational AI Model Training:</strong> We do <strong>not</strong> sell
              your data and do <strong>not</strong> use your workspace content, prompts, or
              generated outputs to train foundational AI models.
            </li>
            <li>
              <strong>AI Quality &amp; Error Debugging Logs (30-Day Retention + 1-Click Opt-Out):</strong>{" "}
              Separately from your saved workspace projects, we may store short-lived AI quality
              evaluation traces (input/output diagnostics and 👍/👎 feedback) strictly to detect
              hallucinations, fix bugs, and improve prompt reliability. These logs are retained on
              a rolling <strong>30-day</strong> window and automatically purged thereafter. You can
              turn off <strong>AI Quality Logging</strong> at any time with one click inside your
              Studio privacy settings.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            4. Sub-Processors &amp; Service Providers
          </h2>
          <p>
            We share personal data only with trusted infrastructure and service providers acting on
            our behalf under data-protection safeguards:
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>Paddle.com:</strong> Merchant of Record for payment processing, tax/VAT
              compliance, invoicing, fraud screening, and subscription management.
            </li>
            <li>
              <strong>Supabase:</strong> Authentication (Google OAuth) and cloud database storage
              for user accounts, workspace projects, and plan entitlements.
            </li>
            <li>
              <strong>Cloudflare:</strong> Edge hosting, Workers compute, Durable Objects, R2
              media storage, DDoS protection, and rate limiting.
            </li>
            <li>
              <strong>Google (Gemini API &amp; Google Sign-In) &amp; Groq API:</strong> AI text
              and media generation APIs used solely to process your active generation requests.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            5. Emails: Transactional vs. Marketing
          </h2>
          <p>
            We send essential <strong>transactional emails</strong> related to your account and
            billing (such as login verification, Paddle payment receipts, renewal/cancellation
            confirmations, and security alerts). We do <strong>not</strong> auto-subscribe you to
            promotional newsletters on sign-up. Any optional product update or marketing emails
            require your explicit opt-in consent and include an immediate unsubscribe link.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            6. Cookies &amp; Local Storage
          </h2>
          <p>
            We use essential session cookies and browser local storage to keep you signed in,
            preserve dark/light theme preferences, and maintain workspace drafts smoothly. You can
            clear or block cookies in your browser settings, though disabling essential cookies may
            prevent Studio sign-in from working properly.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            7. Data Retention &amp; Account Deletion
          </h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>Workspace Projects:</strong> Retained until you delete individual projects or
              request full account deletion.
            </li>
            <li>
              <strong>AI Quality Debugging Logs:</strong> Retained for up to 30 days (or disabled
              immediately when you opt out in Studio).
            </li>
            <li>
              <strong>Billing Records:</strong> Transaction and tax invoice records are retained by
              Paddle as required by financial and tax laws.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            8. Your Privacy Rights (GDPR, UK GDPR &amp; CCPA)
          </h2>
          <p>
            Depending on your location, you have the right to access a copy of your personal data,
            correct inaccurate information, request deletion of your account and workspace data,
            export your data, opt out of AI Quality Logging, or object to certain processing. We do
            not sell or share personal information for cross-context behavioral advertising.
          </p>
          <p>
            To exercise any of these rights, email{" "}
            <a
              href="mailto:support@doitwithai.tools"
              className="font-semibold text-[#5271FF] underline"
            >
              support@doitwithai.tools
            </a>
            . We will respond within 30 days.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            9. Children&apos;s Privacy &amp; Policy Updates
          </h2>
          <p>
            Our Service is not directed to children under 13 (or 16 in the EEA/UK), and we do not
            knowingly collect personal data from them. If you believe a child has provided us
            personal data, please contact us so we can delete it promptly. We may update this
            Privacy Policy from time to time and will post any revisions on this page with an
            updated date.
          </p>
        </section>
      </div>
    </main>
  );
}
