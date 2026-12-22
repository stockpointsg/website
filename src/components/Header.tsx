"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, site, whatsappHref } from "@/lib/site";

const subNavLinks = [
  { href: "/#how-it-works", id: "how-it-works", label: "How it works" },
  { href: "/#site-fit", id: "site-fit", label: "Site fit" },
  { href: "/#menu", id: "menu", label: "Menu" },
  { href: "/#faq", id: "faq", label: "FAQ" },
] as const;

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const ids = nav.map((item) => item.href.replace(/^\/?#/, ""));
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) {
      setActiveId("");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          );
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-22% 0px -65% 0px", threshold: 0 },
    );

    elements.forEach((el) => observer.observe(el));

    function onScroll() {
      if (window.scrollY < 160) {
        setActiveId("");
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      {/* Tier 1: Apple 44px pure black global-nav */}
      <header className="relative z-50 bg-[#000000] text-white">
        <div className="apple-container flex h-[44px] items-center justify-between gap-4">
          <Link
            href="/#top"
            className="inline-flex min-h-[44px] items-center text-[15px] font-semibold leading-none tracking-[-0.015em] text-white transition-opacity hover:opacity-80"
            onClick={() => setOpen(false)}
          >
            {site.name}
          </Link>

          <nav
            className="hidden items-center justify-center gap-5 min-[834px]:flex lg:gap-7"
            aria-label="Primary"
          >
            {nav.map((item) => {
              const id = item.href.replace(/^\/?#/, "");
              const isActive = activeId === id;
              const href = item.href.startsWith("#")
                ? `/${item.href}`
                : item.href;
              return (
                <Link
                  key={item.href}
                  href={href}
                  aria-current={isActive ? "location" : undefined}
                  className={`relative inline-flex h-[44px] items-center text-[12px] font-normal leading-none tracking-[-0.12px] transition-colors ${
                    isActive
                      ? "text-white after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-white"
                      : "text-white/75 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center">
            <a
              href={whatsappHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-[44px] items-center text-[12px] font-normal leading-none tracking-[-0.12px] text-white/75 transition-colors hover:text-white min-[834px]:inline-flex"
            >
              WhatsApp
            </a>

            <button
              type="button"
              className="-mr-2.5 inline-flex h-[44px] w-[44px] items-center justify-center text-white/90 transition-colors hover:text-white min-[834px]:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              <span
                aria-hidden
                className="relative flex h-3 w-4 flex-col justify-between"
              >
                <span
                  className={`block h-[1.5px] w-4 bg-current transition-transform duration-200 ${
                    open ? "translate-y-[5.25px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`block h-[1.5px] w-4 bg-current transition-transform duration-200 ${
                    open ? "-translate-y-[5.25px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {open ? (
          <nav
            id="mobile-nav"
            className="border-t border-white/15 bg-[#000000] min-[834px]:hidden"
            aria-label="Mobile"
          >
            <div className="apple-container py-5">
              <ul className="flex flex-col">
                {nav.map((item) => {
                  const id = item.href.replace(/^\/?#/, "");
                  const isActive = activeId === id;
                  const href = item.href.startsWith("#")
                    ? `/${item.href}`
                    : item.href;
                  return (
                    <li
                      key={item.href}
                      className="border-b border-white/10 last:border-b-0"
                    >
                      <Link
                        href={href}
                        aria-current={isActive ? "location" : undefined}
                        className={`flex min-h-[44px] items-center justify-between py-2.5 text-[21px] font-semibold leading-[1.19] tracking-[-0.01em] transition-colors ${
                          isActive
                            ? "text-[#2997ff]"
                            : "text-white/90 hover:text-white"
                        }`}
                        onClick={() => setOpen(false)}
                      >
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-white/15 pt-5">
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="apple-link-dark inline-flex min-h-[44px] items-center text-[17px] font-normal"
                  onClick={() => setOpen(false)}
                >
                  WhatsApp {site.whatsappDisplay}
                </a>
              </div>
            </div>
          </nav>
        ) : null}
      </header>

      {/* Tier 2: Sticky 52px Apple sub-nav-frosted bar */}
      <div className="apple-frosted sticky top-0 z-40 h-[52px] border-b border-black/[0.08] text-[#1d1d1f]">
        <div className="apple-container flex h-full items-center justify-between gap-4">
          <Link
            href="/#top"
            className="truncate text-[19px] font-semibold leading-[1.19] tracking-[-0.015em] text-[#1d1d1f] sm:text-[21px]"
          >
            StockPoint Smart Vending
          </Link>

          <div className="flex shrink-0 items-center gap-5">
            <nav
              className="hidden items-center gap-5 min-[834px]:flex"
              aria-label="Quick section links"
            >
              {subNavLinks.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "location" : undefined}
                    className={`text-[14px] font-normal leading-[1.29] tracking-[-0.224px] transition-colors ${
                      isActive
                        ? "text-[#0066cc]"
                        : "text-[#1d1d1f]/80 hover:text-[#0066cc]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <Link
              href="/#contact"
              className="relative inline-flex min-h-[36px] items-center justify-center rounded-full bg-[#0066cc] px-4 py-1.5 text-[14px] font-normal leading-none tracking-[-0.224px] text-white transition-[transform,background-color] duration-150 before:absolute before:-inset-y-1 before:inset-x-0 hover:bg-[#0071e3] active:scale-95"
            >
              Free trial
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
