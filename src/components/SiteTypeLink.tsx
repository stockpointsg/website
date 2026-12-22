"use client";

import type { SiteTypeValue } from "@/lib/site";
import { SELECT_SITE_TYPE_EVENT } from "@/components/ContactForm";

type SiteTypeLinkProps = {
  siteType: SiteTypeValue;
  label?: string;
  variant?: "light" | "dark";
  className?: string;
};

export function SiteTypeLink({
  siteType,
  label = "Request for this site",
  variant = "light",
  className = "",
}: SiteTypeLinkProps) {
  function handleClick() {
    window.dispatchEvent(
      new CustomEvent<SiteTypeValue>(SELECT_SITE_TYPE_EVENT, {
        detail: siteType,
      }),
    );
  }

  const colorClass =
    variant === "dark" ? "text-[#2997ff]" : "text-[#0066cc]";

  return (
    <a
      href="#contact"
      onClick={handleClick}
      className={`group mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-[5px] text-[17px] font-normal leading-[1.47] tracking-[-0.015em] underline-offset-4 transition-[transform,color] duration-150 hover:underline active:scale-95 focus-visible:outline-2 focus-visible:outline-[#0071e3] focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100 ${colorClass} ${className}`.trim()}
    >
      <span>{label}</span>
      <span
        aria-hidden="true"
        className="inline-block transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
      >
        →
      </span>
    </a>
  );
}
