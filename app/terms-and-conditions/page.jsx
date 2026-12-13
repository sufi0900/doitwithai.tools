import Link from "next/link";

export const metadata = {
  title: "Terms of Service | Do It With AI Tools",
  description:
    "Terms of Service, Acceptable Use Policy, Paddle Merchant of Record billing terms, and AI output guidelines for Do It With AI Tools.",
  alternates: { canonical: "https://doitwithai.tools/terms-and-conditions" },
};

export default function TermsOfServicePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        Terms of Service
      </h1>
      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
        Last updated: December 13, 2026
      </p>

      <div className="mt-8 space-y-7 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            1. Operator &amp; Agreement to Terms
          </h2>
          <p>
            <strong>Do It With AI Tools</strong> (accessible at{" "}
            <Link href="/" className="font-semibold text-[#5271FF] underline">
              https://doitwithai.tools
            </Link>
            ) is owned and operated by <strong>Sufian Mustafa</strong> (sole proprietor,
            &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;). By accessing our website,
            free browser tools, or paid <strong>Do It With AI Studio</strong> workspace
            (collectively, the &ldquo;Service&rdquo;), you agree to be bound by these Terms of
            Service, our{" "}
            <Link href="/privacy" className="font-semibold text-[#5271FF] underline">
              Privacy Policy
            </Link>
            , and our{" "}
            <Link href="/refund-policy" className="font-semibold text-[#5271FF] underline">
              Refund &amp; Cancellation Policy
            </Link>
            . If you do not agree, do not use the Service.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            2. Eligibility &amp; Accounts
          </h2>
          <p>
            You must be at least 13 years old (or 16 years old in the European Economic Area and
            United Kingdom) to create an account or purchase a subscription. Accounts are
            authenticated via Google Sign-In. You are responsible for maintaining the security of
            your account and for all activity conducted under it. You may not share paid accounts
            across unrelated organizations or bypass plan quotas using automated scripts or
            multiple free accounts.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            3. Subscriptions, Billing &amp; Merchant of Record (Paddle)
          </h2>
          <p>
            Paid subscriptions (Starter, Pro, and Agency plans) are processed by{" "}
            <strong>Paddle.com</strong> as our authorized <strong>Merchant of Record</strong>.
            Paddle legally acts as the reseller of record and handles checkout, payment processing,
            global sales tax/VAT calculation and remittance, invoicing, fraud screening, and refund
            issuance.
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>Recurring Billing:</strong> Subscriptions renew automatically at the end of
              each monthly or annual billing cycle unless canceled prior to renewal.
            </li>
            <li>
              <strong>Quotas &amp; Reset:</strong> Plan allowances (articles, visuals, social
              posts, keyword runs, SEO audits, and connected site slots) are shared across your
              workspace and reset each billing cycle. Unused monthly quotas do not roll over.
            </li>
            <li>
              <strong>Cancellation &amp; Invoices:</strong> You can cancel your subscription,
              update payment details, or download PDF tax invoices anytime via{" "}
              <Link href="/studio/usage" className="font-semibold text-[#5271FF] underline">
                Studio Plan &amp; Usage
              </Link>{" "}
              (&ldquo;Manage Billing &amp; Invoices&rdquo;) or through the billing link in your
              Paddle receipt email.
            </li>
            <li>
              <strong>Refunds:</strong> Refunds are governed by our{" "}
              <Link href="/refund-policy" className="font-semibold text-[#5271FF] underline">
                Refund &amp; Cancellation Policy
              </Link>{" "}
              and Paddle&apos;s Buyer Terms (including a 14-day refund window).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            4. User Content Ownership &amp; AI Output Disclaimer
          </h2>
          <p>
            <strong>You retain ownership</strong> of all prompts, briefs, brand guidelines,
            keywords, and generated outputs (articles, social posts, SEO reports, and visuals) you
            create in the Service, subject to third-party intellectual property laws. You grant us
            a limited, non-exclusive license to host, process, and transmit your content solely as
            needed to deliver and secure the Service.
          </p>
          <p>
            <strong>AI Accuracy Notice:</strong> Automated AI outputs may occasionally contain
            factual inaccuracies, outdated statistics, or unintended similarities to third-party
            material. You are solely responsible for reviewing, verifying, and editing all outputs
            before publishing. We do not guarantee search engine rankings, traffic outcomes, or
            legal, medical, or financial accuracy.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            5. Acceptable Use Policy (Prohibited Conduct)
          </h2>
          <p>
            You agree not to use the Service to generate, store, distribute, or facilitate any
            unlawful, harmful, or abusive content. Strictly prohibited uses include:
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              Child sexual abuse material (CSAM) or any exploitation or endangerment of minors.
            </li>
            <li>
              Terrorism, violent extremism, self-harm or suicide encouragement, or instructions for
              creating weapons, explosives, or dangerous illegal substances.
            </li>
            <li>
              Cyberattacks, malware, ransomware, phishing kits, credential theft, payment card
              fraud, or deceptive financial scams.
            </li>
            <li>
              Non-consensual intimate imagery, doxxing, harassment, defamation, hate speech
              inciting violence, or illegal impersonation.
            </li>
            <li>
              Copyright, trademark, or trade-secret infringement, or scraping/reverse-engineering
              the Service, probing internal infrastructure, or circumventing rate limits and safety
              filters.
            </li>
          </ul>
          <p>
            We deploy automated safety filters and reserve the right to immediately block
            requests, remove offending content, or suspend/terminate accounts that violate this
            Acceptable Use Policy—without prior notice or refund where permitted by law.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            6. Copyright &amp; DMCA Takedown Requests
          </h2>
          <p>
            We respect intellectual property rights and respond promptly to valid copyright or
            abuse notices. If you believe content hosted on or generated via our platform infringes
            your copyright or violates applicable law, email{" "}
            <a
              href="mailto:support@doitwithai.tools"
              className="font-semibold text-[#5271FF] underline"
            >
              support@doitwithai.tools
            </a>{" "}
            with the subject line <em>&ldquo;DMCA / Abuse Notice&rdquo;</em>, identifying the work
            claimed to be infringed, the specific URL or material at issue, and your contact
            information.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            7. Platform Intellectual Property
          </h2>
          <p>
            The Do It With AI Tools software, interface design, branding, documentation, and
            underlying workflows remain the exclusive property of Sufian Mustafa and our licensors.
            These Terms grant you a limited, revocable, non-transferable right to use the Service
            for your internal personal or commercial publishing workflows.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            8. Service Availability, Disclaimers &amp; Limitation of Liability
          </h2>
          <p>
            The Service is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis
            without warranties of uninterrupted uptime or fitness for a particular purpose. To the
            maximum extent permitted by applicable law, Sufian Mustafa / Do It With AI Tools shall
            not be liable for indirect, incidental, special, or consequential damages, lost
            profits, or lost data. Our aggregate liability for any claim arising from the Service
            shall not exceed the total subscription fees you paid to us in the twelve (12) months
            preceding the claim. Nothing in these Terms limits liability where prohibited by law.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            9. Changes to These Terms &amp; Contact
          </h2>
          <p>
            We may update these Terms periodically to reflect new features, pricing changes, or
            legal requirements. Material changes will be posted on this page with an updated
            effective date. Continued use of the Service after updates constitutes acceptance.
          </p>
          <p>
            Questions about these Terms or legal/abuse notices can be sent to{" "}
            <a
              href="mailto:support@doitwithai.tools"
              className="font-semibold text-[#5271FF] underline"
            >
              support@doitwithai.tools
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
