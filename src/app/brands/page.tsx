import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import {
  ParallaxGalleryFrame,
  RevealOnScroll,
  ScrollProgressRail,
} from "@/components/motion";
import { brandOffer, site, whatsappHref } from "@/lib/site";

const description =
  "A physical vending shelf in Singapore for local DTC and e-commerce brands, reaching real footfall without a traditional shop.";

export const metadata: Metadata = {
  title: {
    absolute: "Brand Vending Machines Singapore | StockPoint",
  },
  description,
  alternates: { canonical: "/brands" },
  openGraph: {
    title: "Brand Vending Machines Singapore | StockPoint",
    description,
    url: `${site.url}/brands`,
  },
};

export default function BrandsPage() {
  return (
    <>
      <ScrollProgressRail />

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
                {site.name} · Local brands
              </p>
              <h1 className="apple-hero-display mt-3 text-[#ffffff]">
                A vending machine shelf for local brands.
              </h1>
              <p className="mt-5 max-w-xl text-[17px] font-light leading-[1.47] tracking-[-0.012em] text-[#cccccc] sm:text-[20px] sm:leading-[1.42]">
                Snacks and chilled drinks stay the core of every machine. Where
                a site agrees, a shelf can also carry products from Singapore
                DTC and e-commerce brands, so people can pick them up in person.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#brand-contact" className="apple-btn-primary">
                  Enquire about stocking your products
                </a>
                <a
                  href={whatsappHref(
                    "Hi StockPoint, I’d like to ask about stocking our products.",
                  )}
                  className="apple-btn-secondary-dark"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp {site.whatsappShort}
                </a>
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
                      src={site.machineImage}
                      alt="StockPoint cashless vending machine with snacks and chilled drinks"
                      width={720}
                      height={960}
                      priority
                      sizes="(max-width: 768px) 88vw, 340px"
                      className="block aspect-[3/4] w-full object-contain"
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

      <section className="apple-tile-light py-20 sm:py-24">
        <div className="apple-container-wide">
          <div className="max-w-2xl">
            <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#0066cc]">
              For Singapore brands
            </p>
            <h2 className="apple-display-lg mt-2 text-[#1d1d1f]">
              {brandOffer.title}
            </h2>
            <p className="mt-3 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#333333] sm:text-[19px]">
              {brandOffer.copy}
            </p>
          </div>

          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              "A physical shelf at host sites, for people who already walk past the machine.",
              "The starting mix is agreed with each site, so a brand product sits alongside snacks and chilled drinks where it fits.",
              "Stocking, restocking and the machine stay with our Singapore team.",
            ].map((item, index) => (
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
        </div>
      </section>

      <section
        id="brand-contact"
        className="apple-tile-parchment py-20 sm:py-24"
      >
        <div className="apple-container-wide grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-14">
          <div>
            <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#0066cc]">
              Get started
            </p>
            <h2 className="apple-display-lg mt-2 text-[#1d1d1f]">
              Enquire about stocking your products
            </h2>
            <p className="mt-4 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] text-[#333333]">
              Tell us about your brand and the products you would like on a
              shelf. You can also message us on WhatsApp, or email{" "}
              <a href={`mailto:${site.email}`} className="apple-link">
                {site.email}
              </a>
              .
            </p>
          </div>

          <RevealOnScroll>
            <ContactForm
              defaultSiteType="other"
              defaultSegment="brands"
              defaultMessage="We would like to ask about stocking our products in a StockPoint machine."
              submitLabel="Send brand enquiry"
            />
          </RevealOnScroll>
        </div>
      </section>
    </>
  );
}
