"use client";

import { useEffect, useState } from "react";
import { SiteFitQuiz } from "@/components/SiteFitQuiz";
import { SiteWalkBooking } from "@/components/SiteWalkBooking";

type Tab = "quiz" | "booking";

export function HostTools() {
  const [tab, setTab] = useState<Tab>("quiz");

  useEffect(() => {
    function syncFromHash() {
      if (window.location.hash === "#book-walk") {
        setTab("booking");
      } else if (window.location.hash === "#site-fit") {
        setTab("quiz");
      }
    }
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  function selectTab(next: Tab) {
    setTab(next);
    const hash = next === "booking" ? "#book-walk" : "#site-fit";
    if (window.location.hash !== hash) {
      window.history.replaceState(null, "", hash);
    }
  }

  return (
    <div className="rounded-[18px] border border-[#e0e0e0] bg-[#ffffff] p-6 sm:p-8">
      <div className="border-b border-[#e0e0e0] pb-6">
        <div
          className="inline-flex w-full flex-wrap items-center gap-1 rounded-full border border-black/[0.08] bg-[#f5f5f7] p-1 sm:w-auto sm:flex-nowrap"
          role="tablist"
          aria-label="Host tools"
        >
          <button
            id="host-tab-quiz"
            type="button"
            role="tab"
            aria-selected={tab === "quiz"}
            aria-controls="host-panel-quiz"
            className={`min-h-[44px] flex-1 cursor-pointer rounded-full px-5 py-2.5 text-[14px] font-semibold leading-[1.29] tracking-[-0.015em] transition-[transform,background-color,color] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#0071e3] focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100 sm:flex-initial ${
              tab === "quiz"
                ? "bg-[#0066cc] text-[#ffffff]"
                : "bg-transparent text-[#333333] hover:text-[#1d1d1f]"
            }`}
            onClick={() => selectTab("quiz")}
          >
            1 · Site-fit quiz
          </button>
          <button
            id="host-tab-booking"
            type="button"
            role="tab"
            aria-selected={tab === "booking"}
            aria-controls="host-panel-booking"
            className={`min-h-[44px] flex-1 cursor-pointer rounded-full px-5 py-2.5 text-[14px] font-semibold leading-[1.29] tracking-[-0.015em] transition-[transform,background-color,color] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#0071e3] focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100 sm:flex-initial ${
              tab === "booking"
                ? "bg-[#0066cc] text-[#ffffff]"
                : "bg-transparent text-[#333333] hover:text-[#1d1d1f]"
            }`}
            onClick={() => selectTab("booking")}
          >
            2 · Book a site walk
          </button>
        </div>
      </div>

      <div
        id={tab === "quiz" ? "host-panel-quiz" : "host-panel-booking"}
        className="pt-6 sm:pt-8"
        role="tabpanel"
        aria-labelledby={
          tab === "quiz" ? "host-tab-quiz" : "host-tab-booking"
        }
      >
        {tab === "quiz" ? <SiteFitQuiz /> : <SiteWalkBooking />}
      </div>
    </div>
  );
}
