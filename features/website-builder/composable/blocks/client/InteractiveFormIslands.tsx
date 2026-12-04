"use client";

import React, { useId, useState } from "react";
import { CheckCircle2, Mail, Send } from "lucide-react";
import {
  CARD_BORDERS,
  CARD_SHADOWS,
  ELEVATED_PANEL_SURFACES,
  MUTED_TEXT,
  SECTION_SURFACES,
  SUBTLE_META_TEXT,
  type CardBorderVariant,
  type CardShadowVariant,
  type SurfaceVariant,
} from "../../tokens";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactLeadFormClient({
  surface,
  border,
  shadow,
  heading,
  subheading,
  submitLabel,
  successMessage,
  privacyNote,
}: {
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  submitLabel: string;
  successMessage: string;
  privacyNote: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const nameId = useId();
  const emailId = useId();
  const companyId = useId();
  const messageId = useId();

  const inputClass = `w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-[#3B5BDB] ${
    surface === "matte-dark"
      ? "border-white/15 bg-[#11141B] text-white placeholder:text-slate-400"
      : "border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 dark:border-white/15 dark:bg-[#11141B] dark:text-white"
  }`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setError("Please enter a valid work email.");
      return;
    }
    if (!message.trim()) {
      setError("Please add a brief message.");
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
    >
      <div
        className={`mx-auto max-w-3xl rounded-2xl p-6 sm:p-8 ${ELEVATED_PANEL_SURFACES[surface]} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
      >
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {heading}
        </h2>
        {subheading ? (
          <p className={`mt-2 text-sm leading-relaxed sm:text-base ${MUTED_TEXT[surface]}`}>
            {subheading}
          </p>
        ) : null}

        {submitted ? (
          <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
              <span>{successMessage}</span>
            </div>
            <p className={`mt-2 text-xs ${MUTED_TEXT[surface]}`}>
              Confirmation logged for <strong>{email.trim()}</strong>.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setName("");
                setEmail("");
                setCompany("");
                setMessage("");
              }}
              className="mt-4 inline-flex h-8 items-center rounded-lg border border-emerald-600/30 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-500/10 dark:text-emerald-200"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={nameId} className="mb-1.5 block text-xs font-semibold">
                  Full Name
                </label>
                <input
                  id={nameId}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor={emailId} className="mb-1.5 block text-xs font-semibold">
                  Email Address
                </label>
                <input
                  id={emailId}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor={companyId} className="mb-1.5 block text-xs font-semibold">
                Company or Website (Optional)
              </label>
              <input
                id={companyId}
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="https://example.com"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor={messageId} className="mb-1.5 block text-xs font-semibold">
                How can we help?
              </label>
              <textarea
                id={messageId}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your goals, timeline, or tools needed..."
                className={inputClass}
              />
            </div>

            {error ? (
              <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {error}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#3B5BDB] px-5 text-sm font-semibold text-white transition hover:bg-[#324EC2]"
              >
                <Send className="h-3.5 w-3.5" aria-hidden />
                <span>{submitLabel}</span>
              </button>
              {privacyNote ? (
                <span className={`text-xs ${SUBTLE_META_TEXT[surface]}`}>
                  {privacyNote}
                </span>
              ) : null}
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

export function NewsletterSubscribeBarClient({
  surface,
  border,
  heading,
  subheading,
  placeholder,
  buttonLabel,
  privacyNote,
  successMessage,
}: {
  surface: SurfaceVariant;
  border: CardBorderVariant;
  heading: string;
  subheading: string;
  placeholder: string;
  buttonLabel: string;
  privacyNote: string;
  successMessage: string;
}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(false);
  const emailId = useId();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setError(null);
    setSubscribed(true);
  };

  return (
    <section
      className={`${SECTION_SURFACES[surface]} px-4 py-12 sm:px-6 lg:px-8`}
    >
      <div
        className={`mx-auto max-w-5xl rounded-2xl p-6 sm:p-8 ${ELEVATED_PANEL_SURFACES[surface]} ${CARD_BORDERS[border]} ${CARD_SHADOWS.soft}`}
      >
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
              {heading}
            </h2>
            {subheading ? (
              <p className={`mt-1.5 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                {subheading}
              </p>
            ) : null}
          </div>

          <div className="lg:col-span-6">
            {subscribed ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
                <span>{successMessage}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="space-y-2">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <label htmlFor={emailId} className="sr-only">
                    {placeholder}
                  </label>
                  <div
                    className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg border px-3 ${
                      surface === "matte-dark"
                        ? "border-white/15 bg-[#11141B] text-white"
                        : "border-slate-200 bg-slate-50 text-slate-900 dark:border-white/15 dark:bg-[#11141B] dark:text-white"
                    }`}
                  >
                    <Mail className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
                    <input
                      id={emailId}
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={placeholder}
                      className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-[#3B5BDB] px-5 text-sm font-semibold text-white transition hover:bg-[#324EC2]"
                  >
                    {buttonLabel}
                  </button>
                </div>
                {error ? (
                  <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {error}
                  </p>
                ) : privacyNote ? (
                  <p className={`text-xs ${SUBTLE_META_TEXT[surface]}`}>
                    {privacyNote}
                  </p>
                ) : null}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function WaitlistCaptureCardClient({
  surface,
  border,
  shadow,
  badge,
  heading,
  subheading,
  emailPlaceholder,
  roleOptions,
  buttonLabel,
  successMessage,
}: {
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  badge: string;
  heading: string;
  subheading: string;
  emailPlaceholder: string;
  roleOptions: Array<{ label: string }>;
  buttonLabel: string;
  successMessage: string;
}) {
  const [email, setEmail] = useState("");
  const [selectedRole, setSelectedRole] = useState(
    roleOptions[0]?.label || "Founder / Builder",
  );
  const [error, setError] = useState<string | null>(null);
  const [joined, setJoined] = useState(false);

  const emailId = useId();
  const roleId = useId();

  return (
    <section
      className={`${SECTION_SURFACES[surface]} px-4 py-12 sm:px-6 lg:px-8`}
    >
      <div
        className={`mx-auto max-w-xl rounded-2xl p-6 sm:p-8 ${ELEVATED_PANEL_SURFACES[surface]} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
      >
        {badge ? (
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#3B5BDB] dark:text-[#7892FF]">
            {badge}
          </span>
        ) : null}
        <h2 className="mt-2 text-2xl font-bold tracking-tight">{heading}</h2>
        {subheading ? (
          <p className={`mt-2 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
            {subheading}
          </p>
        ) : null}

        {joined ? (
          <div className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-medium text-emerald-700 dark:text-emerald-300">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
              <span>{successMessage}</span>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!EMAIL_RE.test(email.trim())) {
                setError("Please enter a valid email address.");
                return;
              }
              setError(null);
              setJoined(true);
            }}
            noValidate
            className="mt-5 space-y-3"
          >
            <div>
              <label htmlFor={emailId} className="sr-only">
                {emailPlaceholder}
              </label>
              <input
                id={emailId}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={emailPlaceholder}
                className={`h-10 w-full rounded-lg border px-3 text-sm outline-none focus:border-[#3B5BDB] ${
                  surface === "matte-dark"
                    ? "border-white/15 bg-[#11141B] text-white"
                    : "border-slate-200 bg-slate-50 text-slate-900 dark:border-white/15 dark:bg-[#11141B] dark:text-white"
                }`}
              />
            </div>

            {roleOptions.length > 0 ? (
              <div>
                <label htmlFor={roleId} className="mb-1 block text-xs font-medium">
                  Primary Team Role
                </label>
                <select
                  id={roleId}
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className={`h-10 w-full rounded-lg border px-3 text-sm outline-none focus:border-[#3B5BDB] ${
                    surface === "matte-dark"
                      ? "border-white/15 bg-[#11141B] text-white"
                      : "border-slate-200 bg-slate-50 text-slate-900 dark:border-white/15 dark:bg-[#11141B] dark:text-white"
                  }`}
                >
                  {roleOptions.map((opt, idx) => (
                    <option key={`${opt.label}-${idx}`} value={opt.label}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            {error ? (
              <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#3B5BDB] px-5 text-sm font-semibold text-white transition hover:bg-[#324EC2]"
            >
              {buttonLabel}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
