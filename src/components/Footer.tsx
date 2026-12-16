import Image from "next/image";
import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="site-footer border-t border-white/10 bg-royal-ink text-foam">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-8 sm:py-10 md:flex-row md:items-end md:justify-between md:px-8">
        <div className="flex min-w-0 items-start gap-3">
          <Image
            src="/brand/stockpoint-mascot.jpg"
            alt=""
            width={56}
            height={56}
            className="h-12 w-12 shrink-0 rounded-2xl object-cover ring-1 ring-white/15 sm:h-14 sm:w-14"
          />
          <div className="min-w-0">
            <p className="font-display text-lg font-extrabold tracking-tight sm:text-xl">
              {site.legalName}
            </p>
            <p className="mt-1.5 text-sm text-foam/60 sm:mt-2">UEN {site.uen}</p>
            <p className="mt-1 text-sm text-foam/55">{site.tagline}</p>
          </div>
        </div>
        <ul className="flex flex-col gap-1 text-sm text-foam/80 md:space-y-0">
          <li>
            <a
              href={`https://wa.me/${site.whatsapp}`}
              className="inline-flex min-h-11 items-center underline-offset-2 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp {site.whatsappDisplay}
            </a>
          </li>
          <li>
            <a
              href={`mailto:${site.email}`}
              className="inline-flex min-h-11 items-center break-all underline-offset-2 hover:underline"
            >
              {site.email}
            </a>
          </li>
        </ul>
      </div>
      <div className="border-t border-white/10 px-5 py-4 text-center text-xs leading-relaxed text-foam/40 md:px-8">
        © {new Date().getFullYear()} {site.legalName} · Singapore
      </div>
    </footer>
  );
}
