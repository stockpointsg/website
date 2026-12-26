import { site, type SegmentSlug, type SiteTypeValue } from "@/lib/site";

export const quizSteps = [
  {
    id: "siteKind",
    question: "What kind of site is this?",
    options: [
      { value: "school", label: "School / campus", segment: "schools" as const },
      {
        value: "office",
        label: "Office / CBD / business park",
        segment: "offices" as const,
      },
      {
        value: "condo",
        label: "Condo / co-living / hotel",
        segment: "hotels-coliving" as const,
      },
      {
        value: "sports",
        label: "Gym / sports / leisure",
        segment: "sports" as const,
      },
      { value: "dorm", label: "Dorm / hostel", segment: "dorms" as const },
      {
        value: "industrial",
        label: "Industrial / logistics",
        segment: "industrial" as const,
      },
    ],
  },
  {
    id: "traffic",
    question: "Rough foot traffic per day near the spot?",
    options: [
      { value: "under-100", label: "Under 100" },
      { value: "100-300", label: "100–300" },
      { value: "300-800", label: "300–800" },
      { value: "800-plus", label: "800+" },
    ],
  },
  {
    id: "readiness",
    question: "Power + wall/floor space available?",
    options: [
      { value: "ready", label: "Yes, ready now" },
      { value: "minor-works", label: "Yes, minor works" },
      { value: "unsure", label: "Unsure — need a walk" },
      { value: "not-yet", label: "Not yet" },
    ],
  },
  {
    id: "audience",
    question: "Who would use the machine most?",
    options: [
      { value: "staff", label: "Staff or shift workers" },
      { value: "students", label: "Students" },
      { value: "members-guests", label: "Members or guests" },
      { value: "residents", label: "Residents" },
    ],
  },
] as const;

export type QuizAnswerMap = Record<string, string>;

export function scoreQuizFit(answers: QuizAnswerMap): {
  label: string;
  tone: "strong" | "promising" | "borderline";
  nextStep: string;
} {
  const traffic = answers.traffic;
  const readiness = answers.readiness;

  if (traffic === "under-100" || readiness === "not-yet") {
    return {
      label: "Borderline — a site walk helps confirm fit",
      tone: "borderline",
      nextStep:
        "Book a short site walk or WhatsApp us with photos of the spot.",
    };
  }

  if (traffic === "800-plus" || traffic === "300-800") {
    if (readiness === "ready" || readiness === "minor-works") {
      return {
        label: "Strong fit",
        tone: "strong",
        nextStep:
          "Request a free trial — we’ll line up a site check and curated menu.",
      };
    }
  }

  return {
    label: "Promising — confirm on site",
    tone: "promising",
    nextStep:
      "Share contact details so we can schedule a walk and send overview + menu PDFs.",
  };
}

export function quizSiteTypeValue(answers: QuizAnswerMap): SiteTypeValue {
  const map: Record<string, SiteTypeValue> = {
    school: "school",
    office: "office-business-park",
    condo: "hotel-coliving",
    sports: "sports-leisure-gym",
    dorm: "dorm-hostel",
    industrial: "industrial-logistics",
  };
  return map[answers.siteKind] ?? "other";
}

export const bookingSlots = [
  { value: "tue-15:00", label: "Tue · 3:00 pm" },
  { value: "wed-14:30", label: "Wed · 2:30 pm" },
  { value: "thu-14:00", label: "Thu · 2:00 pm" },
  { value: "thu-16:00", label: "Thu · 4:00 pm" },
  { value: "flexible", label: "Flexible — suggest a time" },
] as const;

export const nurtureSequence = [
  {
    day: 0,
    title: "Thanks + overview",
    subject: "Thanks — StockPoint overview & sample menu",
    body: `Thanks for reaching out to StockPoint.\n\nHere’s our one-page overview and sample menu so your facilities team can review placement, cashless checkout, and the free-trial model.\n\nOverview: ${site.url}${site.docs.overview.href}\nMenu: ${site.url}${site.docs.menu.href}\n\nReply to this email or WhatsApp ${site.whatsappShort} if you’d like a 20-minute site walk.`,
  },
  {
    day: 3,
    title: "Segment story",
    subject: "Quick note on how StockPoint works on sites like yours",
    body: `Following up with a short note on how host sites use StockPoint — free trial install, cashless snacks & chilled drinks, fully managed restocking.\n\nHappy to do a 15-minute call or on-site walk this week.\n\nWhatsApp ${site.whatsappShort} · ${site.email}`,
  },
  {
    day: 8,
    title: "What the trial covers",
    subject: "What the StockPoint free trial covers",
    body: `A quick summary of the free trial: we deliver, install, stock, restock and maintain the machine, and you try it with no lock-in. If it works for your site, we’ll talk through keeping it in place.\n\nBook a walk: ${site.url}/#book-walk`,
  },
  {
    day: 14,
    title: "Last nudge",
    subject: "Still exploring vending for your site?",
    body: `Checking in once more — happy to answer any facilities or committee questions.\n\nOne thing that helps: do you have a preferred spot (with power), and who decides on amenities?\n\nWhatsApp ${site.whatsappShort} · ${site.email}`,
  },
] as const;

export type SegmentLanding = {
  slug: SegmentSlug;
  navLabel: string;
  title: string;
  metaTitle: string;
  headline: string;
  blurb: string;
  proof: string;
  bullets: string[];
  siteTypeValue: SiteTypeValue;
  cta: string;
};

export const segmentLandings: SegmentLanding[] = [
  {
    slug: "sports",
    navLabel: "Sports & gyms",
    title: "Sports, leisure & gyms",
    metaTitle: "Gym vending machine Singapore",
    headline: "Cold drinks and recovery snacks, right off the court.",
    blurb:
      "A gym vending machine for studios, courts, climbing walls and sports halls in Singapore, stocked around your class and booking times.",
    proof: "Typical spots: reception, the corridor to the courts, spectator areas",
    bullets: [
      "Isotonic drinks, water and protein snacks where members already walk past",
      "Fully cashless, so there’s no till and no staffed counter",
      "A free trial, so you see what members actually buy",
    ],
    siteTypeValue: "sports-leisure-gym",
    cta: "Match a sports site",
  },
  {
    slug: "hotels-coliving",
    navLabel: "Hotels & co-living",
    title: "Hotels & co-living",
    metaTitle: "Vending machine for hotels & co-living, Singapore",
    headline: "A late-night snack, without a late-night shop.",
    blurb:
      "A cashless snack and drink vending machine for hotels, serviced residences and co-living spaces. Guests get it any hour, and your ops team doesn’t have to run it.",
    proof: "Typical spots: lift lobbies, clubhouses, mail rooms, side lobbies",
    bullets: [
      "Around-the-clock access with no night-shift staffing",
      "A menu tuned to short-stay guests and long-stay residents",
      "We handle stocking, restocking and machine care",
    ],
    siteTypeValue: "hotel-coliving",
    cta: "See hospitality model",
  },
  {
    slug: "schools",
    navLabel: "Schools",
    title: "Schools & campuses",
    metaTitle: "School vending machine Singapore, nut-free menus",
    headline: "After-CCA hunger, sorted.",
    blurb:
      "A school vending machine with healthier snacks and chilled drinks where students already gather, with nut-free menus when your school needs them.",
    proof: "Typical spots: covered walkways, CCA blocks, boarding houses",
    bullets: [
      "Nut-free and less-sugar menus from day one",
      "No canteen overtime or extra F&B staff",
      "A free trial so your estates team can judge the fit",
    ],
    siteTypeValue: "school",
    cta: "Check school site fit",
  },
  {
    slug: "dorms",
    navLabel: "Dorms",
    title: "Dorms & hostels",
    metaTitle: "Dormitory & hostel vending machine Singapore",
    headline: "Something to eat when residents get back late.",
    blurb:
      "A dormitory vending machine with snacks and chilled drinks for hostels and resident floors, there after the canteen closes and no extra work for your ops team.",
    proof: "Typical spots: common rooms, lift lobbies, pantry corridors",
    bullets: [
      "Restocked around residents’ shift patterns",
      "Cashless payments that work for international residents",
      "A local team you can reach on WhatsApp",
    ],
    siteTypeValue: "dorm-hostel",
    cta: "Talk dorm placement",
  },
  {
    slug: "offices",
    navLabel: "Offices",
    title: "Offices & business parks",
    metaTitle: "Office pantry vending machine Singapore",
    headline: "A stocked office pantry, minus the pantry run.",
    blurb:
      "A snack and chilled-drink vending machine for CBD offices and business parks. We stock it, clean it and fix it, and you can try it free first.",
    proof: "Typical spots: pantries, lift lobbies, floors that work late",
    bullets: [
      "Covers early starts, late meetings and weekend shifts",
      "Cashless checkout with PayNow, cards and mobile wallets",
      "A free trial first, so you judge it on real use",
    ],
    siteTypeValue: "office-business-park",
    cta: "Book an office walk",
  },
  {
    slug: "industrial",
    navLabel: "Industrial",
    title: "Industrial & logistics",
    metaTitle: "Warehouse & factory vending machine Singapore",
    headline: "A break-room vending machine that keeps up with your shifts.",
    blurb:
      "Snacks and chilled drinks for warehouses, factories and logistics hubs, restocked and maintained so your team never has to look after the machine.",
    proof: "Typical spots: canteen annexes, rest areas, gatehouse corridors",
    bullets: [
      "Stocked for shift-change rushes",
      "We handle restocking and repairs",
      "A free trial before any longer arrangement",
    ],
    siteTypeValue: "industrial-logistics",
    cta: "Check industrial fit",
  },
];

export function getSegmentLanding(slug: string): SegmentLanding | undefined {
  return segmentLandings.find((item) => item.slug === slug);
}

export function formatNurturePlaybook(
  leadName: string,
  organisation: string,
): string {
  const lines = [
    "=== NURTURE PLAYBOOK (pause if they reply or book) ===",
    `Lead: ${leadName} · ${organisation}`,
    "",
  ];

  for (const step of nurtureSequence) {
    lines.push(`--- Day ${step.day}: ${step.title} ---`);
    lines.push(`Subject: ${step.subject}`);
    lines.push(step.body);
    lines.push("");
  }

  return lines.join("\n");
}
