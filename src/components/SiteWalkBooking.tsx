"use client";

import { FormEvent, useState } from "react";
import { bookingSlots } from "@/lib/features";
import {
  getSiteTypeLabel,
  site,
  siteTypes,
  whatsappHref,
} from "@/lib/site";

type Status = "idle" | "submitting" | "success" | "error" | "unconfigured";

type WalkFieldName =
  | "name"
  | "email"
  | "organisation"
  | "siteType"
  | "location";

type WalkFieldErrors = Partial<Record<WalkFieldName, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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

type Props = {
  defaultSiteType?: string;
  defaultSegment?: string;
};

export function SiteWalkBooking({
  defaultSiteType = "",
  defaultSegment = "",
}: Props) {
  const [slot, setSlot] = useState<string>(bookingSlots[2].value);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<WalkFieldErrors>({});
  const [fallbackWhatsApp, setFallbackWhatsApp] = useState<string | null>(null);

  function clearFieldError(field: WalkFieldName) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function validate(values: Record<WalkFieldName, string>): WalkFieldErrors {
    const next: WalkFieldErrors = {};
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
      next.location = "Please enter your building name or area.";
    }
    return next;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = new FormData(form);
    const values: Record<WalkFieldName, string> = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      organisation: String(data.get("organisation") ?? "").trim(),
      siteType: String(data.get("siteType") ?? "").trim(),
      location: String(data.get("location") ?? "").trim(),
    };

    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus("idle");
      setMessage("");
      const firstInvalid = Object.keys(nextErrors)[0] as WalkFieldName;
      const el = form.elements.namedItem(firstInvalid) as HTMLElement | null;
      el?.focus();
      return;
    }

    setErrors({});
    setStatus("submitting");
    setMessage("");
    setFallbackWhatsApp(null);

    const slotLabel =
      bookingSlots.find((item) => item.value === slot)?.label ?? slot;
    const phone = String(data.get("phone") ?? "").trim();
    const noteText = String(data.get("message") || "").trim();
    const siteLabel = getSiteTypeLabel(values.siteType) ?? values.siteType;

    const prefilledWhatsApp = whatsappHref(
      `Hi StockPoint — I’d like to book a site walk.\nPreferred slot: ${slotLabel} (SGT)\nName: ${values.name}\nOrganisation: ${values.organisation}\nSite type: ${siteLabel}\nLocation: ${values.location}${phone ? `\nPhone: ${phone}` : ""}${noteText ? `\nNotes: ${noteText}` : ""}`,
    );

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "booking",
          name: values.name,
          email: values.email,
          organisation: values.organisation,
          siteType: values.siteType,
          location: values.location,
          phone,
          bookingSlot: slotLabel,
          segment: defaultSegment || undefined,
          website: String(data.get("website") ?? ""),
          message:
            noteText ||
            `Site walk request for ${slotLabel} (Asia/Singapore). Checklist: power, clearance, foot-traffic path, photo of spot.`,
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
          setMessage(
            `Booking isn’t configured yet. WhatsApp ${site.whatsappShort} to schedule.`,
          );
          return;
        }
        setStatus("error");
        setMessage(
          payload.error ??
            `Something went wrong. WhatsApp ${site.whatsappShort}.`,
        );
        return;
      }

      setStatus("success");
      setMessage(
        `Request sent for ${slotLabel}. We’ll confirm by email and add the walk checklist to your nurture track.`,
      );
      form.reset();
    } catch {
      setFallbackWhatsApp(prefilledWhatsApp);
      setStatus("error");
      setMessage(`Network error. WhatsApp ${site.whatsappShort}.`);
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-[18px] border border-[#e0e0e0] bg-[#f5f5f7] p-6"
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0066cc] text-[#ffffff]"
          >
            <svg
              viewBox="0 0 16 16"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
            </svg>
          </span>
          <div>
            <p className="text-[24px] font-semibold leading-[1.18] tracking-[-0.015em] text-[#1d1d1f]">
              Walk requested
            </p>
            <p className="mt-2 text-[17px] font-normal leading-[1.47] tracking-[-0.015em] text-[#333333]">
              {message}
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-[12px] border border-[#e0e0e0] bg-[#ffffff] p-4 sm:p-5">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6e6e73]">
            Site-walk checklist
          </p>
          <ul className="mt-3 space-y-2.5 text-[14px] font-normal leading-[1.43] tracking-[-0.015em] text-[#333333]">
            <li className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0071e3]"
              />
              <span>We’ll reply from {site.email} to confirm the slot</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0071e3]"
              />
              <span>Bring: power point, clearance, preferred spot photo</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0071e3]"
              />
              <span>No-show → Day 3 nurture template on our side</span>
            </li>
          </ul>
        </div>

        <div className="mt-5">
          <button
            type="button"
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 text-[17px] font-normal leading-[1.47] tracking-[-0.015em] text-[#0066cc] underline-offset-4 transition-[transform,color] duration-150 hover:underline active:scale-95 focus-visible:outline-2 focus-visible:outline-[#0071e3] focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100"
            onClick={() => {
              setStatus("idle");
              setMessage("");
              setFallbackWhatsApp(null);
            }}
          >
            <span>Book another slot</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="walk-website">Website</label>
        <input
          id="walk-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div>
        <p className="text-[17px] font-semibold leading-[1.24] tracking-[-0.015em] text-[#1d1d1f]">
          Preferred slot (Asia/Singapore)
        </p>
        <p className="mt-1 text-[14px] font-normal leading-[1.43] tracking-[-0.015em] text-[#6e6e73]">
          Tue–Thu afternoons work best for site walks.
        </p>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {bookingSlots.map((item) => {
            const isSelected = slot === item.value;
            return (
              <button
                key={item.value}
                type="button"
                className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-[12px] text-left text-[14px] leading-[1.29] tracking-[-0.015em] text-[#1d1d1f] transition-[transform,border-color,background-color] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#0071e3] focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100 ${
                  isSelected
                    ? "border-2 border-[#0071e3] bg-[#f5f5f7] px-[15px] py-[9px] font-semibold"
                    : "border border-[#d2d2d7] bg-[#ffffff] px-4 py-2.5 font-normal hover:border-[#0071e3] hover:bg-[#fafafc]"
                }`}
                onClick={() => setSlot(item.value)}
                aria-pressed={isSelected}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    isSelected
                      ? "border-[#0071e3] bg-[#0071e3] text-[#ffffff]"
                      : "border-[#d2d2d7] bg-[#ffffff]"
                  }`}
                >
                  {isSelected ? (
                    <svg
                      viewBox="0 0 12 12"
                      className="h-2.5 w-2.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M2.5 6.5 5 9l4.5-6" />
                    </svg>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="walk-name" className={LABEL_CLASS}>
            Name
          </label>
          <input
            id="walk-name"
            name="name"
            autoComplete="name"
            maxLength={120}
            required
            className={inputClass(Boolean(errors.name))}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "walk-name-error" : undefined}
            onChange={() => clearFieldError("name")}
          />
          {errors.name ? (
            <p id="walk-name-error" className={ERROR_CLASS}>
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="walk-email" className={LABEL_CLASS}>
            Work email
          </label>
          <input
            id="walk-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
            className={inputClass(Boolean(errors.email))}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "walk-email-error" : undefined}
            onChange={() => clearFieldError("email")}
          />
          {errors.email ? (
            <p id="walk-email-error" className={ERROR_CLASS}>
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="walk-org" className={LABEL_CLASS}>
            Organisation
          </label>
          <input
            id="walk-org"
            name="organisation"
            autoComplete="organization"
            maxLength={160}
            required
            className={inputClass(Boolean(errors.organisation))}
            aria-invalid={Boolean(errors.organisation)}
            aria-describedby={
              errors.organisation ? "walk-org-error" : undefined
            }
            onChange={() => clearFieldError("organisation")}
          />
          {errors.organisation ? (
            <p id="walk-org-error" className={ERROR_CLASS}>
              {errors.organisation}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="walk-phone" className={LABEL_CLASS}>
            WhatsApp / phone
          </label>
          <input
            id="walk-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={40}
            placeholder="Optional"
            className={inputClass(false)}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="walk-type" className={LABEL_CLASS}>
            Site type
          </label>
          <div className="relative">
            <select
              id="walk-type"
              name="siteType"
              required
              defaultValue={defaultSiteType}
              className={`${inputClass(Boolean(errors.siteType))} appearance-none pr-10`}
              aria-invalid={Boolean(errors.siteType)}
              aria-describedby={
                errors.siteType ? "walk-type-error" : undefined
              }
              onChange={() => clearFieldError("siteType")}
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
            <p id="walk-type-error" className={ERROR_CLASS}>
              {errors.siteType}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="walk-location" className={LABEL_CLASS}>
            Site / building
          </label>
          <input
            id="walk-location"
            name="location"
            maxLength={160}
            placeholder="Building name or area"
            required
            className={inputClass(Boolean(errors.location))}
            aria-invalid={Boolean(errors.location)}
            aria-describedby={
              errors.location ? "walk-location-error" : undefined
            }
            onChange={() => clearFieldError("location")}
          />
          {errors.location ? (
            <p id="walk-location-error" className={ERROR_CLASS}>
              {errors.location}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="walk-message" className={LABEL_CLASS}>
          Notes for the walk
        </label>
        <textarea
          id="walk-message"
          name="message"
          maxLength={3000}
          placeholder="Access instructions, proposed spot, decision-maker joining…"
          className={`${inputClass(false)} min-h-[112px] resize-y py-3`}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          className={PRIMARY_BTN_CLASS}
          disabled={status === "submitting"}
        >
          {status === "submitting" ? "Sending…" : "Request site walk"}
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

      {message ? (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-[12px] border border-[#e0e0e0] bg-[#fafafc] px-4 py-3.5"
        >
          <p
            className={`text-[14px] font-normal leading-[1.43] tracking-[-0.015em] ${
              status === "unconfigured" ? "text-[#1d1d1f]" : "text-[#d70015]"
            }`}
          >
            {message}
          </p>
          {fallbackWhatsApp ? (
            <a
              href={fallbackWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-[17px] font-normal leading-[1.47] tracking-[-0.015em] text-[#0066cc] underline-offset-4 hover:underline"
            >
              <span>Send your site walk details via WhatsApp</span>
              <span aria-hidden="true">→</span>
            </a>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
