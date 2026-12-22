"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  quizSiteTypeValue,
  quizSteps,
  scoreQuizFit,
  type QuizAnswerMap,
} from "@/lib/features";
import { site, whatsappHref } from "@/lib/site";

type Status = "idle" | "submitting" | "success" | "error" | "unconfigured";

type QuizFieldName = "name" | "email" | "organisation" | "location";

type QuizFieldErrors = Partial<Record<QuizFieldName, string>>;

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

const PEARL_BTN_CLASS =
  "inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#d2d2d7] bg-[#fafafc] px-5 py-[11px] text-[14px] font-semibold leading-[1.29] tracking-[-0.015em] text-[#333333] transition-[transform,background-color,border-color] duration-150 hover:border-[#6e6e73] hover:bg-[#f5f5f7] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#0071e3] focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100";

export function SiteFitQuiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswerMap>({});
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<QuizFieldErrors>({});
  const [fallbackWhatsApp, setFallbackWhatsApp] = useState<string | null>(null);

  const done = step >= quizSteps.length;
  const fit = useMemo(
    () => (done ? scoreQuizFit(answers) : null),
    [answers, done],
  );

  const selectedSummary = useMemo(() => {
    const items: Array<{ id: string; label: string }> = [];
    for (const item of quizSteps) {
      const val = answers[item.id];
      if (!val) continue;
      const opt = item.options.find((o) => o.value === val);
      if (opt) items.push({ id: item.id, label: opt.label });
    }
    return items;
  }, [answers]);

  function clearFieldError(field: QuizFieldName) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function pickOption(value: string) {
    const current = quizSteps[step];
    setAnswers({ ...answers, [current.id]: value });
    setStep(step + 1);
  }

  function resetQuiz() {
    setStep(0);
    setAnswers({});
    setStatus("idle");
    setMessage("");
    setErrors({});
    setFallbackWhatsApp(null);
  }

  function validate(values: Record<QuizFieldName, string>): QuizFieldErrors {
    const next: QuizFieldErrors = {};
    if (!values.name) next.name = "Please enter your name.";
    if (!values.email) {
      next.email = "Please enter your work email.";
    } else if (!EMAIL_REGEX.test(values.email)) {
      next.email = "Please enter a valid email address.";
    }
    if (!values.organisation) {
      next.organisation = "Please enter your organisation or venue name.";
    }
    if (!values.location) {
      next.location = "Please share your area or building in Singapore.";
    }
    return next;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!fit) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const values: Record<QuizFieldName, string> = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      organisation: String(data.get("organisation") ?? "").trim(),
      location: String(data.get("location") ?? "").trim(),
    };

    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus("idle");
      setMessage("");
      const firstInvalid = Object.keys(nextErrors)[0] as QuizFieldName;
      const el = form.elements.namedItem(firstInvalid) as HTMLElement | null;
      el?.focus();
      return;
    }

    setErrors({});
    setStatus("submitting");
    setMessage("");
    setFallbackWhatsApp(null);

    const siteKind = answers.siteKind;
    const segmentOption = quizSteps[0].options.find(
      (opt) => opt.value === siteKind,
    );
    const segment = segmentOption?.segment ?? "";
    const noteText = String(data.get("message") || "").trim();

    const prefilledWhatsApp = whatsappHref(
      `Hi StockPoint — I completed the site-fit quiz (${fit.label}).\nName: ${values.name}\nOrganisation: ${values.organisation}\nLocation: ${values.location}${noteText ? `\nNotes: ${noteText}` : ""}`,
    );

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "quiz",
          name: values.name,
          email: values.email,
          organisation: values.organisation,
          location: values.location,
          siteType: quizSiteTypeValue(answers),
          segment,
          quizFit: fit.label,
          quizAnswers: answers,
          website: String(data.get("website") ?? ""),
          message:
            noteText ||
            `Site-fit quiz completed. Signal: ${fit.label}. Next: ${fit.nextStep}`,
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
            `Form delivery isn’t configured yet. WhatsApp ${site.whatsappShort} or email ${site.email}.`,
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
        "Thanks — Day 0 nurture started. Download the overview & menu, and we’ll follow up from our inbox with the rest of the sequence.",
      );
      form.reset();
    } catch {
      setFallbackWhatsApp(prefilledWhatsApp);
      setStatus("error");
      setMessage(`Network error. WhatsApp ${site.whatsappShort}.`);
    }
  }

  if (!done) {
    const current = quizSteps[step];
    const progressPercent = Math.round(((step + 1) / quizSteps.length) * 100);
    const currentAnswer = answers[current.id];

    return (
      <div className="grid gap-6">
        <div className="grid gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 text-[14px] leading-[1.43] tracking-[-0.015em]">
              <span className="font-semibold text-[#1d1d1f]">
                Step {step + 1} of {quizSteps.length}
              </span>
              <span
                className="h-1 w-1 rounded-full bg-[#d2d2d7]"
                aria-hidden="true"
              />
              <span className="font-normal text-[#6e6e73]">
                About 30 seconds
              </span>
            </div>

            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-[5px] px-1 text-[14px] font-normal leading-[1.29] tracking-[-0.015em] text-[#0066cc] underline-offset-4 transition-[transform,color] duration-150 hover:underline active:scale-95 focus-visible:outline-2 focus-visible:outline-[#0071e3] focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100"
              >
                <span aria-hidden="true">←</span>
                <span>Previous step</span>
              </button>
            ) : null}
          </div>

          <div
            className="h-[3px] w-full overflow-hidden rounded-full bg-[#e0e0e0]"
            role="progressbar"
            aria-valuenow={step + 1}
            aria-valuemin={1}
            aria-valuemax={quizSteps.length}
            aria-label="Quiz progress"
          >
            <div
              className="h-full rounded-full bg-[#0071e3] transition-[width] duration-300 motion-reduce:transition-none"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <h3 className="text-[24px] font-semibold leading-[1.18] tracking-[-0.015em] text-[#1d1d1f] sm:text-[28px]">
          {current.question}
        </h3>

        <div className="grid gap-3 sm:grid-cols-2">
          {current.options.map((opt) => {
            const isSelected = currentAnswer === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={isSelected}
                className={`flex min-h-[56px] cursor-pointer items-center justify-between gap-3 rounded-[12px] text-left text-[17px] leading-[1.35] tracking-[-0.015em] text-[#1d1d1f] transition-[transform,border-color,background-color] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#0071e3] focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100 ${
                  isSelected
                    ? "border-2 border-[#0071e3] bg-[#f5f5f7] px-[15px] py-[13px] font-semibold"
                    : "border border-[#d2d2d7] bg-[#ffffff] px-4 py-3.5 font-normal hover:border-[#0071e3] hover:bg-[#fafafc]"
                }`}
                onClick={() => pickOption(opt.value)}
              >
                <span>{opt.label}</span>
                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-150 ${
                    isSelected
                      ? "border-[#0071e3] bg-[#0071e3] text-[#ffffff]"
                      : "border-[#d2d2d7] bg-[#ffffff]"
                  }`}
                >
                  {isSelected ? (
                    <svg
                      viewBox="0 0 12 12"
                      className="h-3 w-3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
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

        {selectedSummary.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 border-t border-[#e0e0e0] pt-4">
            <span className="text-[12px] font-semibold leading-[1.3] tracking-[-0.01em] text-[#6e6e73]">
              Selected:
            </span>
            {selectedSummary.map((entry) => (
              <span
                key={entry.id}
                className="rounded-full border border-[#e0e0e0] bg-[#f5f5f7] px-3 py-1 text-[12px] font-normal leading-[1.3] text-[#333333]"
              >
                {entry.label}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  const toneBadgeLabel =
    fit?.tone === "strong"
      ? "Strong fit"
      : fit?.tone === "promising"
        ? "Promising"
        : "Borderline";

  const toneBadgeClass =
    fit?.tone === "strong"
      ? "border-[#0071e3] bg-[#ffffff] text-[#0066cc]"
      : fit?.tone === "promising"
        ? "border-[#d2d2d7] bg-[#ffffff] text-[#1d1d1f]"
        : "border-[#d2d2d7] bg-[#fafafc] text-[#333333]";

  return (
    <div className="grid gap-6">
      <div
        className="h-[3px] w-full overflow-hidden rounded-full bg-[#e0e0e0]"
        role="progressbar"
        aria-valuenow={quizSteps.length}
        aria-valuemin={1}
        aria-valuemax={quizSteps.length}
        aria-label="Quiz complete"
      >
        <div className="h-full w-full rounded-full bg-[#0071e3]" />
      </div>

      <div className="rounded-[18px] border border-[#e0e0e0] bg-[#f5f5f7] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6e6e73]">
            Site signal
          </p>
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-[12px] font-semibold leading-[1.2] ${toneBadgeClass}`}
          >
            {toneBadgeLabel}
          </span>
        </div>

        <h3 className="mt-2.5 text-[24px] font-semibold leading-[1.18] tracking-[-0.015em] text-[#1d1d1f] sm:text-[28px]">
          {fit?.label}
        </h3>
        <p className="mt-2 text-[17px] font-normal leading-[1.47] tracking-[-0.015em] text-[#333333]">
          {fit?.nextStep}
        </p>

        {selectedSummary.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-[#e0e0e0] pt-4">
            {selectedSummary.map((entry) => (
              <span
                key={entry.id}
                className="rounded-full border border-[#e0e0e0] bg-[#ffffff] px-3 py-1 text-[12px] font-normal leading-[1.3] text-[#333333]"
              >
                {entry.label}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      {status === "success" ? (
        <div
          role="status"
          aria-live="polite"
          className="grid gap-5 rounded-[18px] border border-[#e0e0e0] bg-[#ffffff] p-6"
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
              <p className="text-[21px] font-semibold leading-[1.19] tracking-[-0.01em] text-[#1d1d1f]">
                Day 0 nurture started
              </p>
              <p className="mt-2 text-[17px] font-normal leading-[1.47] tracking-[-0.015em] text-[#333333]">
                {message}
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <a
              href={site.docs.overview.href}
              download={site.docs.overview.filename}
              className="group flex min-h-[72px] flex-col justify-between rounded-[12px] border border-[#e0e0e0] bg-[#f5f5f7] p-4 transition-[transform,border-color] duration-150 hover:border-[#0071e3] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#0071e3] focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <div>
                <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.015em] text-[#1d1d1f]">
                  One-page overview
                </p>
                <p className="mt-0.5 text-[12px] font-normal leading-[1.3] text-[#6e6e73]">
                  PDF · Placement &amp; free-trial summary
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-[14px] font-semibold text-[#0066cc] group-hover:underline">
                Download overview <span aria-hidden="true">→</span>
              </span>
            </a>

            <a
              href={site.docs.menu.href}
              download={site.docs.menu.filename}
              className="group flex min-h-[72px] flex-col justify-between rounded-[12px] border border-[#e0e0e0] bg-[#f5f5f7] p-4 transition-[transform,border-color] duration-150 hover:border-[#0071e3] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#0071e3] focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <div>
                <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.015em] text-[#1d1d1f]">
                  Sample menu preview
                </p>
                <p className="mt-0.5 text-[12px] font-normal leading-[1.3] text-[#6e6e73]">
                  PDF · Curated snacks &amp; chilled drinks
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-[14px] font-semibold text-[#0066cc] group-hover:underline">
                Download menu <span aria-hidden="true">→</span>
              </span>
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a href="#book-walk" className={PRIMARY_BTN_CLASS}>
              Book a site walk
            </a>
            <button
              type="button"
              className="inline-flex min-h-[44px] cursor-pointer items-center px-2 text-[17px] font-normal leading-[1.47] tracking-[-0.015em] text-[#0066cc] underline-offset-4 transition-[transform,color] duration-150 hover:underline active:scale-95 focus-visible:outline-2 focus-visible:outline-[#0071e3] focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100"
              onClick={resetQuiz}
            >
              Retake quiz
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="grid gap-5" noValidate>
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="quiz-website">Website</label>
            <input
              id="quiz-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <p className="text-[17px] font-normal leading-[1.47] tracking-[-0.015em] text-[#6e6e73]">
            Leave your details — we’ll email you and add this lead to our CRM
            pipeline with a 14-day nurture checklist.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="quiz-name" className={LABEL_CLASS}>
                Name
              </label>
              <input
                id="quiz-name"
                name="name"
                autoComplete="name"
                maxLength={120}
                required
                className={inputClass(Boolean(errors.name))}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "quiz-name-error" : undefined}
                onChange={() => clearFieldError("name")}
              />
              {errors.name ? (
                <p id="quiz-name-error" className={ERROR_CLASS}>
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="quiz-email" className={LABEL_CLASS}>
                Work email
              </label>
              <input
                id="quiz-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                className={inputClass(Boolean(errors.email))}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "quiz-email-error" : undefined}
                onChange={() => clearFieldError("email")}
              />
              {errors.email ? (
                <p id="quiz-email-error" className={ERROR_CLASS}>
                  {errors.email}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="quiz-org" className={LABEL_CLASS}>
                Organisation
              </label>
              <input
                id="quiz-org"
                name="organisation"
                autoComplete="organization"
                maxLength={160}
                required
                className={inputClass(Boolean(errors.organisation))}
                aria-invalid={Boolean(errors.organisation)}
                aria-describedby={
                  errors.organisation ? "quiz-org-error" : undefined
                }
                onChange={() => clearFieldError("organisation")}
              />
              {errors.organisation ? (
                <p id="quiz-org-error" className={ERROR_CLASS}>
                  {errors.organisation}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="quiz-location" className={LABEL_CLASS}>
                Site location
              </label>
              <input
                id="quiz-location"
                name="location"
                maxLength={160}
                placeholder="e.g. Jurong West / CBD"
                required
                className={inputClass(Boolean(errors.location))}
                aria-invalid={Boolean(errors.location)}
                aria-describedby={
                  errors.location ? "quiz-location-error" : undefined
                }
                onChange={() => clearFieldError("location")}
              />
              {errors.location ? (
                <p id="quiz-location-error" className={ERROR_CLASS}>
                  {errors.location}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="quiz-message" className={LABEL_CLASS}>
              Anything else? (optional)
            </label>
            <textarea
              id="quiz-message"
              name="message"
              maxLength={3000}
              placeholder="Placement ideas, menu needs, decision timing…"
              className={`${inputClass(false)} min-h-[112px] resize-y py-3`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              className={PRIMARY_BTN_CLASS}
              disabled={status === "submitting"}
            >
              {status === "submitting" ? "Sending…" : "Send my site fit"}
            </button>
            <a
              href={whatsappHref()}
              className={SECONDARY_PILL_CLASS}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp {site.whatsappShort}
            </a>
            <button
              type="button"
              className={PEARL_BTN_CLASS}
              onClick={resetQuiz}
            >
              Start over
            </button>
          </div>

          {message ? (
            <div
              role="alert"
              aria-live="polite"
              className="rounded-[12px] border border-[#e0e0e0] bg-[#fafafc] px-4 py-3.5"
            >
              <p
                className={`text-[14px] font-normal leading-[1.43] tracking-[-0.015em] ${
                  status === "unconfigured"
                    ? "text-[#1d1d1f]"
                    : "text-[#d70015]"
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
                  <span>Send your site-fit details via WhatsApp</span>
                  <span aria-hidden="true">→</span>
                </a>
              ) : null}
            </div>
          ) : null}
        </form>
      )}
    </div>
  );
}
