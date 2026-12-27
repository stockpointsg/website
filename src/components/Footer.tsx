import Link from "next/link";
import { nav, segments, site, whatsappHref } from "@/lib/site";

export function Footer() {
  return (
    <footer className="border-t border-[#e0e0e0] bg-[#f5f5f7] py-16 text-[#333333]">
      <div className="apple-container">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 md:grid-cols-4 md:gap-8">
          <div>
            <h2 className="text-[14px] font-semibold leading-[1.29] tracking-[-0.224px] text-[#1d1d1f]">
              Explore
            </h2>
            <ul className="mt-3 text-[14px] font-normal leading-[2.1] tracking-[-0.14px] text-[#333333]">
              {nav.map((item) => {
                const href = item.href.startsWith("#")
                  ? `/${item.href}`
                  : item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={href}
                      className="transition-colors hover:text-[#1d1d1f] hover:underline underline-offset-[3px]"
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <h2 className="text-[14px] font-semibold leading-[1.29] tracking-[-0.224px] text-[#1d1d1f]">
              Who we serve
            </h2>
            <ul className="mt-3 text-[14px] font-normal leading-[2.1] tracking-[-0.14px] text-[#333333]">
              {segments.map((segment) => (
                <li key={segment.slug}>
                  <Link
                    href={`/for/${segment.slug}`}
                    className="transition-colors hover:text-[#1d1d1f] hover:underline underline-offset-[3px]"
                  >
                    {segment.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[14px] font-semibold leading-[1.29] tracking-[-0.224px] text-[#1d1d1f]">
              Resources
            </h2>
            <ul className="mt-3 text-[14px] font-normal leading-[2.1] tracking-[-0.14px] text-[#333333]">
              <li>
                <Link
                  href="/brands"
                  className="transition-colors hover:text-[#1d1d1f] hover:underline underline-offset-[3px]"
                >
                  For local brands
                </Link>
              </li>
              <li>
                <a
                  href={site.docs.overview.href}
                  download={site.docs.overview.filename}
                  className="transition-colors hover:text-[#1d1d1f] hover:underline underline-offset-[3px]"
                >
                  One-page overview (PDF)
                </a>
              </li>
              <li>
                <a
                  href={site.docs.menu.href}
                  download={site.docs.menu.filename}
                  className="transition-colors hover:text-[#1d1d1f] hover:underline underline-offset-[3px]"
                >
                  Sample menu (PDF)
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-[14px] font-semibold leading-[1.29] tracking-[-0.224px] text-[#1d1d1f]">
              Direct contact
            </h2>
            <ul className="mt-3 text-[14px] font-normal leading-[2.1] tracking-[-0.14px] text-[#333333]">
              <li>
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#1d1d1f] hover:underline underline-offset-[3px]"
                >
                  WhatsApp {site.whatsappDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="break-all transition-colors hover:text-[#1d1d1f] hover:underline underline-offset-[3px]"
                >
                  {site.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-[#e0e0e0] pt-5 text-[12px] font-normal leading-[1.5] tracking-[-0.12px] text-[#6e6e73]">
          <p>
            Questions about placement, power or the mix?{" "}
            <a
              href={whatsappHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="apple-link"
            >
              WhatsApp {site.whatsappDisplay}
            </a>{" "}
            or email{" "}
            <a href={`mailto:${site.email}`} className="apple-link">
              {site.email}
            </a>
            .
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-2 border-t border-[#e0e0e0] pt-4 text-[12px] font-normal leading-[1.4] tracking-[-0.12px] text-[#6e6e73] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.legalName} · Singapore
          </p>
          <p>{site.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
