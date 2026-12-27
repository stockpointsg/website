"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import {
  getSiteTypeLabel,
  site,
  siteTypes,
  type SiteTypeValue,
  whatsappHref,
} from "@/lib/site";

type Status = "idle" | "submitting" | "success" | "error" | "unconfigured";

type FieldName =
  | "name"
  | "email"
  | "organisation"
  | "siteType"
  | "location"
  | "message";

type FieldErrors = Partial<Record<FieldName, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const SELECT_SITE_TYPE_EVENT = "stockpoint:select-site-type";

const INPUT_BASE_CLASS =
  "w-full min-h-[44px] rounded-[12px] border bg-[#ffffff] px-4 py-2.5 text-[17px] font-normal leading-[1.47] tracking-[-0.015em] text-[#1d1d1f] placeholder:text-[#6e6e73] transition-colors duration-150 focus:outline-2 focus:outline-offset-0";

function inputClass(hasError: boolean) {
  return `${INPUT_BASE_CLASS} ${
    hasError
      ? "border-[#d70015] focus:border-[#d70015] focus:outline-[#d70015]"
      : "border-[#d2d2d7] hover:border-[#6e6e73] focus:border-[#0071e3] focus:outline-[#0071e3]"
  }`;
}

const LABEL_CLASS =
  "block text-[14px] font-semibold leading-[1.29] tracking-[-0.015em] text-[#1d1d1f]";

const ERROR_CLASS =
  "text-[14px] font-normal leading-[1.43] tracking-[-0.015em] text-[#d70015]";

const PRIMARY_BTN_CLASS =
  "inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0066cc] px-[22px] py-[11px] text-[17px] font-normal leading-[1.2] tracking-[-0.015em] text-[#ffffff] transition-[transform,background-color] duration-150 hover:bg-[#0071e3] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#0071e3] focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100";

const SECONDARY_PILL_CLASS =
  "inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#0066cc] bg-transparent px-[22px] py-[11px] text-[17px] font-normal leading-[1.2] tracking-[-0.015em] text-[#0066cc] transition-[transform,background-color,border-color] duration-150 hover:border-[#0071e3] hover:bg-[#0066cc]/[0.06] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#0071e3] focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100";

type ContactFormProps = {
  defaultSiteType?: string;
  defaultSegment?: string;
  defaultMessage?: string;
};

export function ContactForm({
  defaultSiteType = "",
  defaultSegment = "",
  defaultMessage = "",
}: ContactFormProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [selectedSiteType, setSelectedSiteType] = useState<string>(
    defaultSiteType,
  );
  const [fallbackWhatsApp, setFallbackWhatsApp] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    function handleSelectSiteType(event: Event) {
      const custom = event as CustomEvent<SiteTypeValue>;
      if (custom.detail) {
        setSelectedSiteType(custom.detail);
        setErrors((prev) => {
          if (!prev.siteType) return prev;
          const next = { ...prev };
          delete next.siteType;
          return next;
        });
      }
    }

    window.addEventListener(SELECT_SITE_TYPE_EVENT, handleSelectSiteType);
    return () =>
      window.removeEventListener(SELECT_SITE_TYPE_EVENT, handleSelectSiteType);
  }, []);

  function clearFieldError(field: FieldName) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function validate(values: Record<FieldName, string>): FieldErrors {
    const next: FieldErrors = {};
    if (!values.name) next.name = "Please enter your name.";
    if (!values.email) {
      next.email = "Please enter your work email.";
    } else if (!EMAIL_REGEX.test(values.email)) {
      next.email = "Please enter a valid email address.";
    }
    if (!values.organisation) {
      next.organisation = "Please enter your organisation or venue name.";
    }
    if (!values.siteType) {
      next.siteType = "Please choose the closest site type.";
    }
    if (!values.location) {
      next.location = "Please share your area or building in Singapore.";
    }
    if (!values.message) {
      next.message = "Tell us a little about your site, mix, or products.";
    }
    return next;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const values: Record<FieldName, string> = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      organisation: String(data.get("organisation") ?? "").trim(),
      siteType: String(data.get("siteType") ?? "").trim(),
      location: String(data.get("location") ?? "").trim(),
      message: String(data.get("message") ?? "").trim(),
    };

    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus("idle");
      setStatusMessage("");
      const firstInvalid = Object.keys(nextErrors)[0] as FieldName;
      const el = form.elements.namedItem(firstInvalid) as HTMLElement | null;
      el?.focus();
      return;
    }

    setErrors({});
    setStatus("submitting");
    setStatusMessage("");
    setFallbackWhatsApp(null);

    const siteLabel = getSiteTypeLabel(values.siteType) ?? values.siteType;
    const prefilledWhatsApp = whatsappHref(
      `Hi StockPoint, I’d like to request a free trial.\nName: ${values.name}\nOrganisation: ${values.organisation}\nSite type: ${siteLabel}\nLocation: ${values.location}\nDetails: ${values.message}`,
    );

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          source: "contact",
          segment: defaultSegment || undefined,
          website: String(data.get("website") ?? ""),
        }),
      });

      let payload: { ok?: boolean; error?: string; code?: string } = {};
      try {
        payload = (await res.json()) as {
          ok?: boolean;
          error?: string;
          code?: string;
        };
      } catch {
        // Non-JSON response
      }

      if (!res.ok || !payload.ok) {
        setFallbackWhatsApp(prefilledWhatsApp);
        if (payload.code === "UNCONFIGURED") {
          setStatus("unconfigured");
          setStatusMessage(
            `The form isn’t sending yet. WhatsApp ${site.whatsappShort} or email ${site.email} with your details.`,
          );
          return;
        }
        setStatus("error");
        setStatusMessage(
          payload.error ??
            `Something went wrong. Please WhatsApp ${site.whatsappShort} or email ${site.email}.`,
        );
        return;
      }

      setStatus("success");
      setStatusMessage(
        `Thanks, ${values.name}. We’ve got your request and will reply from ${site.email} shortly. The overview and menu are below if you want them now.`,
      );
      form.reset();
      setSelectedSiteType(defaultSiteType);
    } catch {
      setFallbackWhatsApp(prefilledWhatsApp);
      setStatus("error");
      setStatusMessage(
        `We couldn’t send that. WhatsApp ${site.whatsappShort} or email ${site.email} with your details.`,
      );
    }
  }

  return (
    <div className="rounded-[18px] border border-[#e0e0e0] bg-[#ffffff] p-6 sm:p-8">
      <form
        ref={formRef}
        id="contact-form"
        onSubmit={onSubmit}
        className="grid gap-5"
        noValidate
      >
        {/* Honeypot field for basic spam filtering */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input
            id="website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="name" className={LABEL_CLASS}>
              Name
            </label>
            <input
              id="name"
              name="name"
              autoComplete="name"
              maxLength={120}
              required
              className={inputClass(Boolean(errors.name))}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "name-error" : undefined}
              onChange={() => clearFieldError("name")}
            />
            {errors.name ? (
              <p id="name-error" className={ERROR_CLASS}>
                {errors.name}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className={LABEL_CLASS}>
              Work email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              className={inputClass(Boolean(errors.email))}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              onChange={() => clearFieldError("email")}
            />
            {errors.email ? (
              <p id="email-error" className={ERROR_CLASS}>
                {errors.email}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="organisation" className={LABEL_CLASS}>
            Organisation
          </label>
          <input
            id="organisation"
            name="organisation"
            autoComplete="organization"
            maxLength={160}
            placeholder="e.g. a gym, school, office or brand name"
            required
            className={inputClass(Boolean(errors.organisation))}
            aria-invalid={Boolean(errors.organisation)}
            aria-describedby={
              errors.organisation ? "organisation-error" : undefined
            }
            onChange={() => clearFieldError("organisation")}
          />
          {errors.organisation ? (
            <p id="organisation-error" className={ERROR_CLASS}>
              {errors.organisation}
            </p>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="siteType" className={LABEL_CLASS}>
              Site type
            </label>
            <div className="relative">
              <select
                id="siteType"
                name="siteType"
                required
                value={selectedSiteType}
                className={`${inputClass(Boolean(errors.siteType))} appearance-none pr-10`}
                aria-invalid={Boolean(errors.siteType)}
                aria-describedby={
                  errors.siteType ? "siteType-error" : undefined
                }
                onChange={(e) => {
                  setSelectedSiteType(e.target.value);
                  clearFieldError("siteType");
                }}
              >
                <option value="" disabled>
                  Select one
                </option>
                {siteTypes.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6e6e73]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m4 6 4 4 4-4" />
              </svg>
            </div>
            {errors.siteType ? (
              <p id="siteType-error" className={ERROR_CLASS}>
                {errors.siteType}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="location" className={LABEL_CLASS}>
              Site location
            </label>
            <input
              id="location"
              name="location"
              maxLength={160}
              placeholder="e.g. Jurong West / CBD"
              required
              className={inputClass(Boolean(errors.location))}
              aria-invalid={Boolean(errors.location)}
              aria-describedby={errors.location ? "location-error" : undefined}
              onChange={() => clearFieldError("location")}
            />
            {errors.location ? (
              <p id="location-error" className={ERROR_CLASS}>
                {errors.location}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="message" className={LABEL_CLASS}>
            Message
          </label>
          <textarea
            id="message"
            name="message"
            maxLength={3000}
            required
            placeholder="Who uses the site, where the machine could go, mix needs, or products you would like stocked…"
            defaultValue={defaultMessage}
            className={`${inputClass(Boolean(errors.message))} min-h-[120px] resize-y py-3`}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "message-error" : undefined}
            onChange={() => clearFieldError("message")}
          />
          {errors.message ? (
            <p id="message-error" className={ERROR_CLASS}>
              {errors.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
          <button
            type="submit"
            className={PRIMARY_BTN_CLASS}
            disabled={status === "submitting"}
          >
            {status === "submitting" ? "Sending…" : "Request a free trial"}
          </button>
          <a
            href={whatsappHref()}
            className={SECONDARY_PILL_CLASS}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp {site.whatsappShort}
          </a>
        </div>

        {statusMessage ? (
          <div
            role={status === "success" ? "status" : "alert"}
            aria-live="polite"
            className={
              status === "success"
                ? "rounded-[18px] border border-[#e0e0e0] bg-[#f5f5f7] p-5"
                : "rounded-[12px] border border-[#e0e0e0] bg-[#fafafc] px-4 py-3.5"
            }
          >
            {status === "success" ? (
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0066cc] text-[#ffffff]"
                >
                  <svg
                    viewBox="0 0 16 16"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                  </svg>
                </span>
                <p className="text-[17px] font-normal leading-[1.47] tracking-[-0.015em] text-[#1d1d1f]">
                  {statusMessage}
                </p>
              </div>
            ) : (
              <p
                className={`text-[14px] font-normal leading-[1.43] tracking-[-0.015em] ${
                  status === "unconfigured"
                    ? "text-[#1d1d1f]"
                    : "text-[#d70015]"
                }`}
              >
                {statusMessage}
              </p>
            )}

            {status === "success" ? (
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={site.docs.overview.href}
                  className={PRIMARY_BTN_CLASS}
                  download={site.docs.overview.filename}
                >
                  Overview PDF
                </a>
                <a
                  href={site.docs.menu.href}
                  className={SECONDARY_PILL_CLASS}
                  download={site.docs.menu.filename}
                >
                  Menu PDF
                </a>
              </div>
            ) : null}

            {fallbackWhatsApp ? (
              <a
                href={fallbackWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-[17px] font-normal leading-[1.47] tracking-[-0.015em] text-[#0066cc] underline-offset-4 hover:underline"
              >
                <span>Send your filled details via WhatsApp</span>
                <span aria-hidden="true">→</span>
              </a>
            ) : null}
          </div>
        ) : null}
      </form>
    </div>
  );
}
