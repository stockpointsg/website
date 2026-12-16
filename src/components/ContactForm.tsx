"use client";

import { FormEvent, useState } from "react";
import { site, siteTypes } from "@/lib/site";

type Status = "idle" | "submitting" | "success" | "error" | "unconfigured";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setMessage("");

    const form = event.currentTarget;
    const data = new FormData(form);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          organisation: data.get("organisation"),
          siteType: data.get("siteType"),
          location: data.get("location"),
          message: data.get("message"),
          email: data.get("email"),
        }),
      });

      const payload = (await res.json()) as {
        ok?: boolean;
        error?: string;
        code?: string;
      };

      if (!res.ok || !payload.ok) {
        if (payload.code === "UNCONFIGURED") {
          setStatus("unconfigured");
          setMessage(
            `Form delivery isn’t configured yet. WhatsApp ${site.whatsappDisplay} or email ${site.email}.`,
          );
          return;
        }
        setStatus("error");
        setMessage(
          payload.error ??
            `Something went wrong. WhatsApp ${site.whatsappDisplay} or email ${site.email}.`,
        );
        return;
      }

      setStatus("success");
      setMessage("Thanks — we’ll reply from stockpointsg@gmail.com shortly.");
      form.reset();
    } catch {
      setStatus("error");
      setMessage(
        `Network error. WhatsApp ${site.whatsappDisplay} or email ${site.email}.`,
      );
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="field">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            name="name"
            autoComplete="name"
            enterKeyHint="next"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="email">Work email</label>
          <input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="next"
            required
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="organisation">Organisation</label>
        <input
          id="organisation"
          name="organisation"
          autoComplete="organization"
          enterKeyHint="next"
          required
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="field">
          <label htmlFor="siteType">Site type</label>
          <select id="siteType" name="siteType" required defaultValue="">
            <option value="" disabled>
              Select one
            </option>
            {siteTypes.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="location">Site location</label>
          <input
            id="location"
            name="location"
            autoComplete="address-level2"
            enterKeyHint="next"
            placeholder="e.g. Jurong West / CBD"
            required
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="message">Message</label>
        <textarea
          id="message"
          name="message"
          required
          enterKeyHint="send"
          placeholder="Foot traffic, preferred placement, menu needs (e.g. nut-free)…"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="submit"
          className="btn btn-dark btn-stack"
          disabled={status === "submitting"}
        >
          {status === "submitting" ? "Sending…" : "Request a free trial"}
        </button>
        <a
          href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(
            "Hi StockPoint — I’d like to ask about a free trial for our site.",
          )}`}
          className="btn btn-outline btn-stack"
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp {site.whatsappDisplay}
        </a>
      </div>

      {message ? (
        <p
          role="status"
          className={`rounded-2xl px-4 py-3 text-sm ${
            status === "success"
              ? "bg-teal-soft text-royal-ink"
              : status === "unconfigured"
                ? "bg-orange/15 text-ink"
                : "bg-red-50 text-red-900"
          }`}
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}
