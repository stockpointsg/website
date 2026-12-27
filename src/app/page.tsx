import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { HostTools } from "@/components/HostTools";
import {
  FloatingStickyBar,
  KineticTextReveal,
  RevealOnScroll,
  ScrollProgressRail,
  ScrollScrubTimeline,
  StickyHeroStage,
} from "@/components/motion";
import {
  benefits,
  beyondRange,
  faqs,
  highlights,
  menuCategories,
  segments,
  site,
  steps,
  whatsappHref,
} from "@/lib/site";

export const metadata: Metadata = {
  title: "Snack and drink vending, free trial in Singapore",
  description: site.description,
  keywords: [
    "snack and drink vending Singapore",
    "vending machine free trial",
    "office pantry vending",
    "StockPoint",
  ],
  alternates: { canonical: "/" },
};

const rolloutSteps = steps.map((step) => ({
  title: step.title,
  body: step.copy,
}));

const BEYOND_ICON_PROPS = {
  "aria-hidden": true,
  viewBox: "0 0 24 24",
  className: "mt-0.5 h-5 w-5 shrink-0 text-[#0066cc]",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function BeyondRangeIcon({ index }: { index: number }) {
  if (index === 0) {
    return (
      <svg {...BEYOND_ICON_PROPS}>
        <path d="M8 8V7a4 4 0 0 1 8 0v1" />
        <path d="M6.5 8h11l-.8 12H7.3L6.5 8Z" />
      </svg>
    );
  }

  if (index === 1) {
    return (
      <svg {...BEYOND_ICON_PROPS}>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 4c2.2 2.4 3.4 5.1 3.4 8s-1.2 5.6-3.4 8" />
        <path d="M12 4c-2.2 2.4-3.4 5.1-3.4 8s1.2 5.6 3.4 8" />
        <path d="M4.4 9.5h15.2" />
        <path d="M4.4 14.5h15.2" />
      </svg>
    );
  }

  return (
    <svg {...BEYOND_ICON_PROPS}>
      <path d="M4 9.5 12 4l8 5.5" />
      <path d="M6 10.5V19h12v-8.5" />
      <path d="M10 19v-5h4v5" />
    </svg>
  );
}

export default function HomePage() {
  return (
    <>
      <ScrollProgressRail />

      {/* 1. Dark Keynote Hero Stage (#top, #000000) */}
      <StickyHeroStage
        eyebrow={site.tagline}
        headline="A vending machine for your site, with zero setup cost."
        subheadline="Snacks and chilled drinks, with cashless checkout. We curate each machine with the site, and can add everyday essentials or specialty items where they help. We install, restock and maintain it, and the free trial covers utilities. For qualifying sites in Singapore."
        primaryCta={{ label: "Request a free trial", href: "#contact" }}
        secondaryCta={{
          label: "Book a site visit",
          href: "#book-walk",
        }}
        metaNote={`${site.legalName} · Singapore`}
        stats={highlights}
      />

      {/* 2. Editorial Statement Bridge (#ffffff) */}
      <section className="apple-tile-light py-20 sm:py-28 lg:py-32">
        <div className="apple-container">
          <KineticTextReveal
            eyebrow="What a qualifying site needs"
            tone="light"
            text="A small indoor or sheltered space, an always-on 13A power point, and access for restocking during operating hours."
            highlightWords={["sheltered", "always-on", "13A", "restocking"]}
          />
        </div>
      </section>

      {/* 3. How It Works (#how-it-works, #272729) */}
      <section
        id="how-it-works"
        className="apple-tile-dark py-20 sm:py-24 lg:py-28"
      >
        <div className="apple-container-wide">
          <ScrollScrubTimeline
            eyebrow="Simple rollout"
            title="How the free trial works"
            subtitle="Four steps from a first chat to a stocked machine on your site."
            steps={rolloutSteps}
            tone="dark"
          />
        </div>
      </section>

      {/* 4. Benefits (#benefits, #f5f5f7) */}
      <section
        id="benefits"
        className="apple-tile-parchment py-20 sm:py-24 lg:py-28"
      >
        <div className="apple-container-wide">
          <div className="max-w-2xl">
            <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#0066cc]">
              Why sites choose StockPoint
            </p>
            <h2 className="apple-display-lg mt-2 text-[#1d1d1f]">
              What your site gets
            </h2>
            <p className="mt-3 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#333333] sm:text-[19px]">
              We install, restock and maintain the machine. Your team does not
              have to run it.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((item, index) => (
              <RevealOnScroll
                key={item.title}
                delayMs={index * 70}
                className="h-full"
              >
                <article className="apple-card flex h-full flex-col p-6 sm:p-7">
                  <p className="text-[12px] font-semibold tabular-nums tracking-[-0.01em] text-[#0066cc]">
                    0{index + 1}
                  </p>
                  <h3 className="mt-3 text-[21px] font-semibold leading-[1.19] tracking-[-0.015em] text-[#1d1d1f]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#333333]">
                    {item.copy}
                  </p>
                </article>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Who We Serve (#who-we-serve, #000000 dark gallery tile) */}
      <section
        id="who-we-serve"
        className="bg-[#000000] py-20 text-[#ffffff] sm:py-24 lg:py-28"
      >
        <div className="apple-container-wide">
          <div className="max-w-2xl">
            <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#2997ff]">
              Across Singapore
            </p>
            <h2 className="apple-display-lg mt-2 text-[#ffffff]">
              Sites we work with in Singapore
            </h2>
            <p className="mt-3 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#cccccc] sm:text-[19px]">
              Facilities, estate, school and admin managers use StockPoint for
              staff, students, members and residents. Open the page for your
              kind of site, or{" "}
              <a href="#site-fit" className="apple-link-dark">
                check if your site fits
              </a>
              .
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {segments.map((item, index) => (
              <RevealOnScroll
                key={item.slug}
                delayMs={index * 70}
                className="h-full"
              >
                <article className="flex h-full flex-col justify-between rounded-[18px] border border-white/[0.12] bg-[#1d1d1f] p-6 sm:p-7">
                  <div>
                    <h3 className="text-[21px] font-semibold leading-[1.19] tracking-[-0.015em] text-[#ffffff]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#cccccc]">
                      {item.copy}
                    </p>
                  </div>
                  <div className="mt-6">
                    <Link
                      href={`/for/${item.slug}`}
                      className="apple-link-dark inline-flex min-h-[44px] items-center gap-1 text-[17px] font-normal leading-[1.24] tracking-[-0.022em]"
                    >
                      <span>Learn more</span>
                      <span aria-hidden="true">›</span>
                    </Link>
                  </div>
                </article>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Host Tools: Site-fit quiz + walk booking (#site-fit & #book-walk, #f5f5f7) */}
      <section
        id="site-fit"
        className="apple-tile-parchment py-20 sm:py-24 lg:py-28"
      >
        <div id="book-walk" className="apple-container-wide">
          <div className="max-w-2xl">
            <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#0066cc]">
              Not sure yet?
            </p>
            <h2 className="apple-display-lg mt-2 text-[#1d1d1f]">
              Check if your site fits, or book a 20-minute visit on a Tuesday
              to Thursday afternoon.
            </h2>
            <p className="mt-3 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#333333] sm:text-[19px]">
              Answer four short questions, or pick an afternoon slot and we
              will look at the space and the power point.
            </p>
          </div>

          <RevealOnScroll className="mt-10">
            <HostTools />
          </RevealOnScroll>
        </div>
      </section>

      {/* 7. Sample Menu Spec Sheet (#menu, #ffffff) */}
      <section id="menu" className="apple-tile-light py-20 sm:py-24 lg:py-28">
        <div className="apple-container-wide">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#0066cc]">
                Snacks and chilled drinks
              </p>
              <h2 className="apple-display-lg mt-2 text-[#1d1d1f]">
                Sample menu preview
              </h2>
              <p className="mt-3 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#333333] sm:text-[19px]">
                Each machine starts with snacks and chilled drinks. We curate
                the mix with the site, and can add daily necessities or
                venue-specific items if that is what residents, members,
                students or staff actually need. If your site needs a nut-free
                mix, we can talk that through.
              </p>
            </div>
            <div className="shrink-0">
              <a
                href={site.docs.menu.href}
                className="apple-btn-primary"
                download={site.docs.menu.filename}
              >
                {site.docs.menu.label} (PDF)
              </a>
            </div>
          </div>

          <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-12">
            <RevealOnScroll>
              <div className="border-t border-[#e0e0e0] pt-6">
                <h3 className="text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#0066cc]">
                  Snacks
                </h3>
                <ul className="mt-4 divide-y divide-[#e0e0e0] border-b border-[#e0e0e0]">
                  {menuCategories.snacks.map((item) => (
                    <li key={item.name} className="py-5">
                      <p className="text-[17px] font-semibold leading-[1.24] tracking-[-0.022em] text-[#1d1d1f]">
                        {item.name}
                      </p>
                      <p className="mt-1.5 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#333333]">
                        {item.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={90}>
              <div className="border-t border-[#e0e0e0] pt-6">
                <h3 className="text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#0066cc]">
                  Chilled drinks
                </h3>
                <ul className="mt-4 divide-y divide-[#e0e0e0] border-b border-[#e0e0e0]">
                  {menuCategories.drinks.map((item) => (
                    <li key={item.name} className="py-5">
                      <p className="text-[17px] font-semibold leading-[1.24] tracking-[-0.022em] text-[#1d1d1f]">
                        {item.name}
                      </p>
                      <p className="mt-1.5 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#333333]">
                        {item.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* 8. Beyond snacks and drinks (#beyond, #f5f5f7) */}
      <section
        id="beyond"
        className="apple-tile-parchment py-20 sm:py-24 lg:py-28"
      >
        <div className="apple-container-wide">
          <div className="max-w-2xl">
            <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#0066cc]">
              Curated with each site
            </p>
            <h2 className="apple-display-lg mt-2 text-[#1d1d1f]">
              Beyond snacks and drinks
            </h2>
            <p className="mt-3 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#333333] sm:text-[19px]">
              Snacks and chilled drinks stay at the centre of every machine.
              For some sites, we can also stock everyday essentials, items
              that match the venue, or products from local brands.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {beyondRange.map((item, index) => (
              <RevealOnScroll
                key={item.title}
                delayMs={index * 70}
                className="h-full"
              >
                <article className="apple-card flex h-full flex-col p-6 sm:p-7">
                  <p className="text-[12px] font-semibold tabular-nums tracking-[-0.01em] text-[#0066cc]">
                    0{index + 1}
                  </p>
                  <div className="mt-3 flex items-start gap-2.5">
                    <BeyondRangeIcon index={index} />
                    <h3 className="text-[21px] font-semibold leading-[1.19] tracking-[-0.015em] text-[#1d1d1f]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-2.5 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#333333]">
                    {item.copy}
                  </p>
                  {"cta" in item && item.cta ? (
                    <a
                      href={item.cta.href}
                      className="apple-link mt-5 inline-flex min-h-[44px] items-center gap-1 text-[17px] font-normal leading-[1.24] tracking-[-0.022em]"
                    >
                      <span>{item.cta.label}</span>
                      <span aria-hidden="true">›</span>
                    </a>
                  ) : null}
                </article>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Shareable PDFs (#assets, #252527 dark tile) */}
      <section
        id="assets"
        className="apple-tile-dark-3 py-16 sm:py-20 lg:py-24"
      >
        <div className="apple-container-wide">
          <div className="max-w-2xl">
            <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#2997ff]">
              For your committee
            </p>
            <h2 className="apple-display-lg mt-2 text-[#ffffff]">
              Shareable PDFs for your team
            </h2>
            <p className="mt-3 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#cccccc]">
              Send the one-page overview and sample menu to your committee or
              management office.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <RevealOnScroll className="h-full">
              <article className="apple-card-dark flex h-full flex-col justify-between p-6 sm:p-8">
                <div>
                  <p className="text-[12px] font-semibold tracking-[-0.01em] text-[#2997ff]">
                    PDF · {site.docs.overview.filename}
                  </p>
                  <h3 className="mt-3 text-[21px] font-semibold leading-[1.19] tracking-[-0.015em] text-[#ffffff]">
                    One-page company overview
                  </h3>
                  <p className="mt-2.5 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#cccccc]">
                    How the free trial works, what a qualifying site needs, and
                    how we roll it out. Ready to share with facilities and
                    admin teams.
                  </p>
                </div>
                <div className="mt-6">
                  <a
                    href={site.docs.overview.href}
                    className="apple-btn-primary"
                    download={site.docs.overview.filename}
                  >
                    {site.docs.overview.label}
                  </a>
                </div>
              </article>
            </RevealOnScroll>

            <RevealOnScroll delayMs={90} className="h-full">
              <article className="apple-card-dark flex h-full flex-col justify-between p-6 sm:p-8">
                <div>
                  <p className="text-[12px] font-semibold tracking-[-0.01em] text-[#2997ff]">
                    PDF · {site.docs.menu.filename}
                  </p>
                  <h3 className="mt-3 text-[21px] font-semibold leading-[1.19] tracking-[-0.015em] text-[#ffffff]">
                    Sample menu preview
                  </h3>
                  <p className="mt-2.5 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#cccccc]">
                    A sample of the snacks and chilled drinks we stock,
                    including less-sugar picks. The live mix for each site can
                    go further. If your site needs a nut-free mix, we can talk
                    that through.
                  </p>
                </div>
                <div className="mt-6">
                  <a
                    href={site.docs.menu.href}
                    className="apple-btn-secondary-dark"
                    download={site.docs.menu.filename}
                  >
                    {site.docs.menu.label}
                  </a>
                </div>
              </article>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* 10. FAQ (#faq, #ffffff) */}
      <section id="faq" className="apple-tile-light py-20 sm:py-24 lg:py-28">
        <div className="apple-container">
          <div>
            <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#0066cc]">
              Common questions
            </p>
            <h2 className="apple-display-lg mt-2 text-[#1d1d1f]">
              Questions about the trial
            </h2>
          </div>

          <div className="mt-10 border-t border-[#e0e0e0]">
            {faqs.map((item) => (
              <details
                key={item.q}
                className="group border-b border-[#e0e0e0]"
              >
                <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-6 py-5 text-[19px] font-semibold leading-[1.24] tracking-[-0.015em] text-[#1d1d1f] marker:content-none sm:text-[21px] [&::-webkit-details-marker]:hidden">
                  <span>{item.q}</span>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-[24px] font-light leading-none text-[#0066cc] transition-transform duration-200 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="pb-6 pr-8 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#333333]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Contact (#contact, #f5f5f7 parchment tile) */}
      <section
        id="contact"
        className="apple-tile-parchment py-20 sm:py-24 lg:py-28"
      >
        <div className="apple-container-wide grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-14">
          <div>
            <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#0066cc]">
              Get started
            </p>
            <h2 className="apple-display-lg mt-2 text-[#1d1d1f]">
              Request a free trial
            </h2>
            <p className="mt-4 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#333333]">
              Tell us about your site and we’ll get in touch. F&amp;B suppliers
              and local e-commerce or DTC brands looking for a physical
              vending channel are welcome too. You can also message us on
              WhatsApp, or email{" "}
              <a href={`mailto:${site.email}`} className="apple-link">
                {site.email}
              </a>
              .
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={whatsappHref()}
                className="apple-btn-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp {site.whatsappDisplay}
              </a>
              <a href={`mailto:${site.email}`} className="apple-btn-secondary">
                Email us
              </a>
            </div>

            <dl className="mt-10 space-y-3.5 border-t border-[#e0e0e0] pt-6 text-[14px] leading-[1.43] tracking-[-0.015em]">
              <div className="flex justify-between gap-4">
                <dt className="font-normal text-[#7a7a7a]">Company</dt>
                <dd className="font-semibold text-[#1d1d1f]">
                  {site.legalName}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="font-normal text-[#7a7a7a]">Location</dt>
                <dd className="font-semibold text-[#1d1d1f]">Singapore</dd>
              </div>
            </dl>
          </div>

          <RevealOnScroll>
            <ContactForm />
          </RevealOnScroll>
        </div>
      </section>

      <FloatingStickyBar
        label="Snack and chilled-drink vending · free trial"
        primaryCta={{ label: "Request a free trial", href: "#contact" }}
        secondaryCta={{
          label: "Book a site visit",
          href: "#book-walk",
        }}
      />
    </>
  );
}
