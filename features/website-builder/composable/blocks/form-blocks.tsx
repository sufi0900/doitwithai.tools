import React, { type ReactElement } from "react";
import { ArrowRight, Calendar } from "lucide-react";
import { sanitizeEmbedHtml } from "../sanitize-html";
import {
  CARD_BORDERS,
  CARD_SHADOWS,
  ELEVATED_PANEL_SURFACES,
  MUTED_TEXT,
  SECTION_SURFACES,
  SUBTLE_META_TEXT,
  asArray,
  asString,
  pickBorder,
  pickShadow,
  pickSurface,
  safeHref,
  safeRender,
  type CardBorderVariant,
  type CardShadowVariant,
  type SurfaceVariant,
} from "../tokens";
import {
  ContactLeadFormClient,
  NewsletterSubscribeBarClient,
  WaitlistCaptureCardClient,
} from "./client/InteractiveFormIslands";

export interface ContactLeadFormProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  submitLabel: string;
  successMessage: string;
  privacyNote: string;
}

export interface NewsletterSubscribeBarProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  heading: string;
  subheading: string;
  placeholder: string;
  buttonLabel: string;
  privacyNote: string;
  successMessage: string;
}

export interface WaitlistCaptureCardProps {
  id?: string;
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
}

export interface BookingLinkBannerProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  eyebrow: string;
  heading: string;
  description: string;
  durationText: string;
  availabilityText: string;
  buttonLabel: string;
  buttonHref: string;
}

export interface CustomHtmlEmbedProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  heading: string;
  caption: string;
  html: string;
}

export type FormBlockComponents = {
  ContactLeadForm: ContactLeadFormProps;
  NewsletterSubscribeBar: NewsletterSubscribeBarProps;
  WaitlistCaptureCard: WaitlistCaptureCardProps;
  BookingLinkBanner: BookingLinkBannerProps;
  CustomHtmlEmbed: CustomHtmlEmbedProps;
};

export const formRenderComponents: {
  [K in keyof FormBlockComponents]: {
    render: (props: FormBlockComponents[K]) => ReactElement;
  };
} = {
  ContactLeadForm: {
    render: (props) =>
      safeRender("ContactLeadForm", () => (
        <ContactLeadFormClient
          surface={pickSurface(props.surface, "crisp-light")}
          border={pickBorder(props.border, "hairline")}
          shadow={pickShadow(props.shadow, "soft")}
          heading={asString(props.heading, "Tell Us About Your Project")}
          subheading={asString(
            props.subheading,
            "Send your requirements directly and we will respond within one business day.",
          )}
          submitLabel={asString(props.submitLabel, "Send Inquiry")}
          successMessage={asString(
            props.successMessage,
            "Thanks — your inquiry has been recorded.",
          )}
          privacyNote={asString(props.privacyNote, "No spam · Direct reply only")}
        />
      )),
  },

  NewsletterSubscribeBar: {
    render: (props) =>
      safeRender("NewsletterSubscribeBar", () => (
        <NewsletterSubscribeBarClient
          surface={pickSurface(props.surface, "warm-paper")}
          border={pickBorder(props.border, "hairline")}
          heading={asString(props.heading, "Weekly Technical SEO & AI Playbooks")}
          subheading={asString(
            props.subheading,
            "Practical teardowns, workflows, and tool releases once a week.",
          )}
          placeholder={asString(props.placeholder, "you@company.com")}
          buttonLabel={asString(props.buttonLabel, "Subscribe")}
          privacyNote={asString(props.privacyNote, "Unsubscribe in one click.")}
          successMessage={asString(
            props.successMessage,
            "Subscribed — watch your inbox for the next issue.",
          )}
        />
      )),
  },

  WaitlistCaptureCard: {
    render: (props) =>
      safeRender("WaitlistCaptureCard", () => {
        const rawRoles = asArray<{ label?: string }>(props.roleOptions);
        const roleOptions = (
          rawRoles.length > 0
            ? rawRoles
            : [
                { label: "SEO & Growth Lead" },
                { label: "Founder / Product" },
                { label: "Agency Partner" },
              ]
        ).map((item) => ({
          label: asString(item?.label, "Team Member"),
        }));

        return (
          <WaitlistCaptureCardClient
            surface={pickSurface(props.surface, "crisp-light")}
            border={pickBorder(props.border, "hairline")}
            shadow={pickShadow(props.shadow, "soft")}
            badge={asString(props.badge, "EARLY ACCESS")}
            heading={asString(props.heading, "Reserve Priority Workspace Access")}
            subheading={asString(
              props.subheading,
              "Get notified when new composable data widgets and integrations roll out.",
            )}
            emailPlaceholder={asString(props.emailPlaceholder, "work@domain.com")}
            roleOptions={roleOptions}
            buttonLabel={asString(props.buttonLabel, "Join Waitlist")}
            successMessage={asString(
              props.successMessage,
              "You are on the early-access list.",
            )}
          />
        );
      }),
  },

  BookingLinkBanner: {
    render: (props) =>
      safeRender("BookingLinkBanner", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const buttonLabel = asString(props.buttonLabel, "Schedule 20-Min Walkthrough");

        return (
          <section
            className={`${SECTION_SURFACES[surface]} px-4 py-12 sm:px-6 lg:px-8`}
          >
            <div
              className={`mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-2xl p-6 sm:flex-row sm:items-center sm:p-8 ${ELEVATED_PANEL_SURFACES[surface]} ${CARD_BORDERS[border]} ${CARD_SHADOWS.soft}`}
            >
              <div className="max-w-2xl">
                {asString(props.eyebrow).trim() ? (
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#3B5BDB] dark:text-[#7892FF]">
                    {props.eyebrow}
                  </p>
                ) : null}
                <h2 className="mt-1.5 text-xl font-bold tracking-tight sm:text-2xl">
                  {asString(props.heading, "Book a Live Architecture Review")}
                </h2>
                {asString(props.description).trim() ? (
                  <p className={`mt-2 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                    {props.description}
                  </p>
                ) : null}
                <div className={`mt-3 flex flex-wrap items-center gap-4 text-xs ${SUBTLE_META_TEXT[surface]}`}>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#3B5BDB] dark:text-[#7892FF]" aria-hidden />
                    {asString(props.durationText, "20 min live session")}
                  </span>
                  <span>{asString(props.availabilityText, "Mon–Fri · UTC / EST")}</span>
                </div>
              </div>

              <a
                href={safeHref(props.buttonHref || "#contact")}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-5 text-sm font-semibold text-white transition hover:bg-[#324EC2]"
              >
                <span>{buttonLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
            </div>
          </section>
        );
      }),
  },

  CustomHtmlEmbed: {
    render: (props) =>
      safeRender("CustomHtmlEmbed", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const cleanHtml = sanitizeEmbedHtml(
          asString(
            props.html,
            "<h3>Sanitized Callout</h3><p>Allowed editorial HTML tags render cleanly while scripts, iframes, and unsafe handlers are automatically stripped.</p>",
          ),
        );

        return (
          <section
            className={`${SECTION_SURFACES[surface]} px-4 py-12 sm:px-6 lg:px-8`}
          >
            <div
              className={`mx-auto max-w-4xl rounded-xl p-6 ${ELEVATED_PANEL_SURFACES[surface]} ${CARD_BORDERS[border]} ${CARD_SHADOWS.soft}`}
            >
              {asString(props.heading).trim() ? (
                <h2 className="text-lg font-bold tracking-tight">
                  {props.heading}
                </h2>
              ) : null}
              {asString(props.caption).trim() ? (
                <p className={`mt-1 text-xs ${SUBTLE_META_TEXT[surface]}`}>
                  {props.caption}
                </p>
              ) : null}

              {cleanHtml ? (
                <div
                  className="mt-4 space-y-2 text-sm leading-relaxed [&_a]:font-semibold [&_a]:text-[#3B5BDB] [&_a]:underline [&_h3]:text-base [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-5"
                  dangerouslySetInnerHTML={{ __html: cleanHtml }}
                />
              ) : (
                <p className={`mt-4 text-xs ${SUBTLE_META_TEXT[surface]}`}>
                  No safe HTML content provided. Scripts, iframes, and inline event handlers are stripped automatically.
                </p>
              )}
            </div>
          </section>
        );
      }),
  },
};
