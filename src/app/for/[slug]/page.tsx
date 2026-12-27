import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/ContactForm";
import { SiteWalkBooking } from "@/components/SiteWalkBooking";
import {
  ParallaxGalleryFrame,
  RevealOnScroll,
  ScrollProgressRail,
} from "@/components/motion";
import { getSegmentLanding, segmentLandings } from "@/lib/features";
import { site, whatsappHref } from "@/lib/site";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return segmentLandings.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const segment = getSegmentLanding(slug);
  if (!segment) return {};

  return {
    title: segment.metaTitle,
    description: segment.blurb,
    alternates: { canonical: `/for/${segment.slug}` },
    openGraph: {
      title: `${segment.headline} · StockPoint`,
      description: segment.blurb,
      url: `${site.url}/for/${segment.slug}`,
    },
  };
}

export default async function SegmentLandingPage({ params }: Props) {
  const { slug } = await params;
  const segment = getSegmentLanding(slug);
  if (!segment) notFound();

  return (
    <>
      <ScrollProgressRail />

      {/* 1. Full-Bleed Dark Hero Tile (#000000) */}
      <section
        id="top"
        className="bg-[#000000] py-14 text-[#ffffff] sm:py-20 lg:py-24"
      >
        <div className="apple-container-wide">
          <div>
            <Link
              href="/"
              className="apple-link-dark inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-normal leading-[1.29] tracking-[-0.015em]"
            >
              <span aria-hidden="true">←</span>
              <span>Back to overview</span>
            </Link>
          </div>

          <div className="mt-4 grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
            <div className="min-w-0">
              <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#2997ff]">
                {site.name} · {segment.navLabel}
              </p>
              <h1 className="apple-hero-display mt-3 text-[#ffffff]">
                {segment.headline}
              </h1>
              <p className="mt-5 max-w-xl text-[17px] font-light leading-[1.47] tracking-[-0.012em] text-[#cccccc] sm:text-[20px] sm:leading-[1.42]">
                {segment.blurb}
              </p>
              <p className="mt-4 text-[14px] font-normal leading-[1.43] tracking-[-0.015em] text-[#cccccc]/80">
                {segment.proof}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#segment-contact" className="apple-btn-primary">
                  {segment.cta}
                </a>
                <a href="#segment-walk" className="apple-btn-secondary-dark">
                  Book a site visit
                </a>
                <Link
                  href="/#site-fit"
                  className="apple-link-dark inline-flex min-h-[44px] items-center gap-1 px-2 text-[17px] font-normal leading-[1.24] tracking-[-0.022em]"
                >
                  <span>Check if your site fits</span>
                  <span aria-hidden="true">›</span>
                </Link>
              </div>
            </div>

            <div className="flex justify-center lg:justify-end">
              <ParallaxGalleryFrame
                speed={20}
                scaleFrom={0.97}
                className="w-full max-w-[340px]"
              >
                <figure className="rounded-[18px] border border-white/[0.12] bg-[#1d1d1f] p-4">
                  <div className="apple-product-shadow overflow-hidden rounded-[11px] bg-[#000000]">
                    <Image
                      src="/brand/stockpoint-mascot.jpg"
                      alt="StockPoint mascot, a friendly cashless vending machine"
                      width={1024}
                      height={1024}
                      priority
                      sizes="(max-width: 768px) 88vw, 340px"
                      className="block aspect-square w-full object-cover"
                    />
                  </div>
                  <figcaption className="mt-3.5 flex items-center justify-between gap-3 px-0.5 text-[12px] font-normal leading-[1.3] tracking-[-0.01em] text-[#cccccc]">
                    <span className="font-semibold text-[#ffffff]">
                      Snacks and chilled drinks first
                    </span>
                    <span className="text-[#2997ff]">13A plug · Cashless</span>
                  </figcaption>
                </figure>
              </ParallaxGalleryFrame>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Segment Highlights Tile (#ffffff) */}
      <section className="apple-tile-light py-20 sm:py-24">
        <div className="apple-container-wide">
          <div className="max-w-2xl">
            <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#0066cc]">
              {segment.title}
            </p>
            <h2 className="apple-display-lg mt-2 text-[#1d1d1f]">
              Why this works for your site
            </h2>
          </div>

          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {segment.bullets.map((item, index) => (
              <li key={item} className="h-full">
                <RevealOnScroll delayMs={index * 70} className="h-full">
                  <article className="apple-card flex h-full flex-col p-6 sm:p-7">
                    <p className="text-[12px] font-semibold tabular-nums tracking-[-0.01em] text-[#0066cc]">
                      0{index + 1}
                    </p>
                    <p className="mt-3 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#1d1d1f]">
                      {item}
                    </p>
                  </article>
                </RevealOnScroll>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <a
              href={site.docs.overview.href}
              className="apple-btn-primary"
              download={site.docs.overview.filename}
            >
              Download overview
            </a>
            <a
              href={site.docs.menu.href}
              className="apple-btn-secondary"
              download={site.docs.menu.filename}
            >
              Download menu
            </a>
          </div>
        </div>
      </section>

      {/* 3. Site Walk Tile (#segment-walk, #f5f5f7) */}
      <section id="segment-walk" className="apple-tile-parchment py-20 sm:py-24">
        <div className="apple-container-wide grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-14">
          <div>
            <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#0066cc]">
              On-site check
            </p>
            <h2 className="apple-display-lg mt-2 text-[#1d1d1f]">
              Book a 20-minute site visit
            </h2>
            <p className="mt-4 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#333333]">
              Book a 20-minute visit on a Tuesday to Thursday afternoon. We
              will check the power point, the sheltered space, and how people
              move through the area.
            </p>
            <div className="mt-7">
              <a
                href={whatsappHref()}
                className="apple-btn-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp {site.whatsappShort}
              </a>
            </div>
          </div>

          <RevealOnScroll>
            <div className="apple-card p-6 sm:p-8">
              <SiteWalkBooking
                defaultSiteType={segment.siteTypeValue}
                defaultSegment={segment.slug}
              />
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* 4. Contact Tile (#segment-contact, #ffffff) + Segment Switcher */}
      <section id="segment-contact" className="apple-tile-light py-20 sm:py-24">
        <div className="apple-container-wide">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-14">
            <div>
              <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#0066cc]">
                Get started
              </p>
              <h2 className="apple-display-lg mt-2 text-[#1d1d1f]">
                Request a free trial
              </h2>
              <p className="mt-4 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#333333]">
                Tell us about your site and we’ll get in touch with the next steps. F&amp;B suppliers and local brands looking for a vending shelf can write in too.
              </p>
              <p className="mt-4 text-[14px] font-normal leading-[1.43] tracking-[-0.015em] text-[#7a7a7a]">
                Prefer direct chat?{" "}
                <a
                  href={whatsappHref()}
                  className="apple-link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp {site.whatsappDisplay}
                </a>{" "}
                or{" "}
                <a href={`mailto:${site.email}`} className="apple-link">
                  {site.email}
                </a>
                .
              </p>
            </div>

            <RevealOnScroll>
              <ContactForm
                defaultSiteType={segment.siteTypeValue}
                defaultSegment={segment.slug}
                defaultMessage={`Interested in StockPoint for our ${segment.title.toLowerCase()} site.`}
              />
            </RevealOnScroll>
          </div>

          {/* 6-pill segment switcher strip */}
          <div className="mt-16 border-t border-[#e0e0e0] pt-10">
            <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#1d1d1f]">
              Other kinds of sites we work with
            </p>
            <nav
              aria-label="Other kinds of sites"
              className="mt-4 flex flex-wrap gap-2.5"
            >
              {segmentLandings.map((item) => {
                const isCurrent = item.slug === segment.slug;
                return (
                  <Link
                    key={item.slug}
                    href={`/for/${item.slug}`}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`inline-flex min-h-[44px] items-center justify-center rounded-full border px-4 py-2 text-[14px] leading-[1.29] tracking-[-0.015em] transition-[background-color,border-color,color,transform] duration-150 active:scale-95 ${
                      isCurrent
                        ? "border-[#0066cc] bg-[#0066cc] font-semibold text-[#ffffff]"
                        : "border-[#e0e0e0] bg-[#ffffff] font-normal text-[#1d1d1f] hover:border-[#0066cc] hover:text-[#0066cc]"
                    }`}
                  >
                    {item.navLabel}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </section>
    </>
  );
}
