import Image from "next/image";
import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import {
  benefits,
  faqs,
  menuCategories,
  segments,
  site,
  steps,
} from "@/lib/site";

export const metadata: Metadata = {
  title: "Free vending machine placement Singapore",
  description: site.description,
  keywords: [
    "vending machine Singapore",
    "free vending machine placement",
    "office vending Singapore",
    "school vending machine Singapore",
    "cashless vending Singapore",
    "StockPoint",
  ],
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <div id="top">
      {/* 1. Hero */}
      <section className="atmosphere relative md:min-h-[min(100svh,920px)]">
        <div className="mx-auto flex max-w-6xl flex-col justify-center gap-5 px-5 pb-10 pt-6 sm:gap-6 md:min-h-[min(100svh,920px)] md:gap-8 md:px-8 md:pb-12 md:pt-6">
          <div className="brand-slot relative z-10">
            <p className="rise text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-teal-soft/90 sm:text-sm sm:tracking-[0.2em]">
              {site.tagline}
            </p>
            <h1 className="brand-wordmark rise rise-delay-1 font-display mt-2 font-extrabold sm:mt-3">
              STOCKPOINT
            </h1>
          </div>

          <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-4">
            <div className="order-2 relative z-10 min-w-0 md:order-1 md:pr-4 lg:pr-0">
              <p className="rise rise-delay-2 max-w-xl text-base leading-relaxed text-foam/85 sm:text-lg md:text-xl">
                Free-trial cashless snacks &amp; chilled drinks for Singapore
                host sites — installed, stocked, and managed by a local partner.
              </p>
              <div className="rise rise-delay-3 mt-6 flex w-full max-w-md flex-col gap-3 sm:mt-8 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center">
                <a href="#contact" className="btn btn-primary btn-stack">
                  Request a free trial
                </a>
                <a
                  href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(
                    "Hi StockPoint — I’d like to ask about a free trial for our site.",
                  )}`}
                  className="btn btn-ghost btn-stack"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
              </div>
              <p className="rise rise-delay-3 mt-4 text-sm leading-snug text-foam/65 sm:mt-5">
                {site.launchNote}
              </p>
            </div>

            <div className="order-1 relative flex justify-center md:order-2 md:justify-end md:self-stretch md:min-h-[380px] lg:min-h-[420px]">
              <div className="mascot-float relative aspect-square w-[min(88vw,420px)] shrink-0 sm:w-[min(92vw,480px)] md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:h-full md:w-[min(42vw,460px)] lg:right-[-6%] lg:w-[min(54vw,620px)] xl:right-[-10%]">
                <Image
                  src="/brand/stockpoint-mascot.jpg"
                  alt="StockPoint mascot — friendly cashless combo vending machine"
                  width={1024}
                  height={1024}
                  priority
                  sizes="(max-width: 768px) 88vw, (max-width: 1024px) 42vw, 620px"
                  className="h-full w-full object-contain drop-shadow-[0_30px_60px_rgba(11,31,92,0.45)]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. How it works */}
      <section id="how-it-works" className="section-pad bg-foam">
        <div className="reveal-on-scroll mx-auto max-w-6xl px-5 md:px-8">
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl md:text-4xl">
            How it works
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft/80 sm:text-base md:text-lg">
            Four steps from first chat to a machine your people actually use.
          </p>
          <ol className="mt-8 grid gap-5 sm:mt-10 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step.title} className="border-t-2 border-teal pt-4 sm:pt-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal">
                  Step {index + 1}
                </p>
                <h3 className="font-display mt-2 text-lg font-bold text-ink sm:text-xl">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft/75">
                  {step.copy}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. Benefits */}
      <section id="benefits" className="section-pad bg-mist/50">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl md:text-4xl">
            Benefits for host sites
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft/80 sm:text-base md:text-lg">
            Collaborative placement — not a faceless vendor drop-off.
          </p>
          <div className="mt-8 grid gap-6 sm:mt-10 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
            {benefits.map((item) => (
              <article key={item.title} className="border-t border-royal/15 pt-4 sm:pt-5">
                <h3 className="font-display text-lg font-bold text-ink sm:text-xl">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft/75 md:text-base">
                  {item.copy}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Who we serve */}
      <section id="who-we-serve" className="section-pad bg-foam">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl md:text-4xl">
            Who we serve
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft/80 sm:text-base md:text-lg">
            Built for facility, estate, leasing, and admin managers across
            Singapore.
          </p>
          <div className="mt-8 grid gap-5 sm:mt-10 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
            {segments.map((item) => (
              <article key={item.title} className="border-t border-royal/15 pt-4 sm:pt-5">
                <h3 className="font-display text-base font-bold text-ink sm:text-lg">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft/75">
                  {item.copy}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Sample menu */}
      <section id="menu" className="section-pad bg-royal-ink text-foam">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
            Sample menu preview
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-foam/75 sm:text-base md:text-lg">
            Curated per site from snacks and chilled drinks — adjusted on sales
            and feedback. Special menus (e.g. nut-free for schools) available.
          </p>
          <div className="mt-8 grid gap-8 sm:mt-10 md:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-teal sm:text-sm">
                Snacks
              </h3>
              <ul className="mt-4 space-y-3">
                {menuCategories.snacks.map((item) => (
                  <li
                    key={item}
                    className="border-l-2 border-orange pl-3 text-sm leading-snug text-foam/85 sm:pl-4 sm:text-base"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-teal sm:text-sm">
                Chilled drinks
              </h3>
              <ul className="mt-4 space-y-3">
                {menuCategories.drinks.map((item) => (
                  <li
                    key={item}
                    className="border-l-2 border-orange pl-3 text-sm leading-snug text-foam/85 sm:pl-4 sm:text-base"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Downloads */}
      <section id="assets" className="border-y border-royal/10 bg-mist/40 py-8 sm:py-12">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 sm:gap-6 md:flex-row md:items-center md:justify-between md:px-8">
          <div className="min-w-0">
            <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
              Overview &amp; sample menu
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft/75 md:text-base">
              Shareable PDFs for facility managers — company overview and a
              sample menu preview.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            <a
              href={site.docs.overview.href}
              className="btn btn-dark btn-stack"
              download={site.docs.overview.filename}
            >
              {site.docs.overview.label}
            </a>
            <a
              href={site.docs.menu.href}
              className="btn btn-outline btn-stack"
              download={site.docs.menu.filename}
            >
              {site.docs.menu.label}
            </a>
          </div>
        </div>
      </section>

      {/* 6. FAQ */}
      <section id="faq" className="section-pad bg-foam">
        <div className="mx-auto max-w-3xl px-5 md:px-8">
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl md:text-4xl">
            FAQ
          </h2>
          <div className="mt-6 divide-y divide-royal/10 sm:mt-8">
            {faqs.map((item) => (
              <details key={item.q} className="group py-3 sm:py-5">
                <summary className="faq-summary font-display text-base font-bold text-ink sm:text-lg">
                  <span className="flex items-start justify-between gap-3 sm:gap-4">
                    <span className="min-w-0 flex-1 text-left leading-snug">
                      {item.q}
                    </span>
                    <span className="faq-icon" aria-hidden>
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-2 pr-8 text-sm leading-relaxed text-ink-soft/80 sm:mt-3 md:text-base">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Contact */}
      <section id="contact" className="section-pad bg-mist/45">
        <div className="reveal-on-scroll mx-auto grid max-w-6xl gap-8 px-5 md:grid-cols-[0.9fr_1.1fr] md:gap-10 md:px-8">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl md:text-4xl">
              Request a free trial
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft/80 sm:mt-4 sm:text-base">
              Tell us about your site. We reply from {site.email} — or message
              us on WhatsApp {site.whatsappDisplay}.
            </p>
            <a
              href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(
                "Hi StockPoint — I’d like to ask about a free trial for our site.",
              )}`}
              className="btn btn-primary btn-stack mt-5 sm:mt-6"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp {site.whatsappDisplay}
            </a>
          </div>
          <div className="rounded-xl border border-royal/10 bg-white/90 p-4 sm:p-6 md:p-8">
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
