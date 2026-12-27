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
    question: "Roughly how many people pass the spot each day?",
    options: [
      { value: "under-100", label: "Under 100" },
      { value: "100-300", label: "100–300" },
      { value: "300-800", label: "300–800" },
      { value: "800-plus", label: "800+" },
    ],
  },
  {
    id: "readiness",
    question: "Do you have power and space ready?",
    options: [
      { value: "ready", label: "Yes, ready now" },
      { value: "minor-works", label: "Yes, with minor works" },
      { value: "unsure", label: "Unsure, we need a visit" },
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
      label: "A site visit would help confirm the fit",
      tone: "borderline",
      nextStep:
        "Book a 20-minute site visit, or WhatsApp us a few photos of the spot.",
    };
  }

  if (traffic === "800-plus" || traffic === "300-800") {
    if (readiness === "ready" || readiness === "minor-works") {
      return {
        label: "Strong fit",
        tone: "strong",
        nextStep:
          "Request a free trial. We’ll arrange a site visit and a starting menu.",
      };
    }
  }

  return {
    label: "Promising. Let’s confirm on site",
    tone: "promising",
    nextStep:
      "Share your details and we’ll arrange a site visit, then send the overview and menu.",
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
  { value: "flexible", label: "Flexible, suggest a time" },
] as const;

export const nurtureSequence = [
  {
    day: 0,
    title: "Thanks + overview",
    subject: "Thanks — StockPoint overview & sample menu",
    body: `Thanks for reaching out to StockPoint.\n\nHere’s our one-page overview and sample menu, so your facilities team can review placement, cashless checkout and the free trial.\n\nOverview: ${site.url}${site.docs.overview.href}\nMenu: ${site.url}${site.docs.menu.href}\n\nReply to this email or WhatsApp ${site.whatsappShort} if you’d like a 20-minute site visit.`,
  },
  {
    day: 3,
    title: "Segment story",
    subject: "Quick note on how StockPoint works on sites like yours",
    body: `A short note on how StockPoint works on sites like yours: a free trial, cashless snacks and chilled drinks, a mix curated with the site, and restocking by our Singapore team.\n\nHappy to arrange a short call or a site visit this week.\n\nWhatsApp ${site.whatsappShort} · ${site.email}`,
  },
  {
    day: 8,
    title: "What the trial covers",
    subject: "What the StockPoint free trial covers",
    body: `A quick summary of the free trial: we deliver, install, stock, restock and maintain the machine. For qualifying sites, setup is free and the trial covers utilities. The trial is usually 1 to 6 months. Either party can end it with 1 month’s notice, with no fees, and StockPoint removes the machine.\n\nBook a site visit: ${site.url}/#book-walk`,
  },
  {
    day: 14,
    title: "Last nudge",
    subject: "Still exploring vending for your site?",
    body: `Checking in once more. Happy to answer any facilities or committee questions.\n\nOne thing that helps: do you have a preferred sheltered spot with always-on 13A power, and who decides on amenities?\n\nWhatsApp ${site.whatsappShort} · ${site.email}`,
  },
] as const;

export type SegmentLanding = {
  slug: SegmentSlug;
  navLabel: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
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
    metaTitle: "Sports Vending Machines Singapore",
    metaDescription:
      "Sports and gym vending machines in Singapore with snacks and chilled drinks, plus kit if members need it. Free trial for qualifying sites.",
    headline: "A vending machine, right off the court.",
    blurb:
      "A machine for studios, courts, climbing walls and sports halls in Singapore. Snacks and chilled drinks come first, and we can add chalk, tape or other kit if members need it. We install, restock and maintain it. For qualifying sites.",
    proof: "Typical spots: reception, the corridor to the courts, spectator areas",
    bullets: [
      "Members can pick up water, isotonic drinks and snacks on the way to and from the courts, with no staffed counter.",
      "If the venue needs it, the mix can also include climbing chalk, athletic tape, grip socks, shuttlecocks, pickleball or padel balls, or sweat towels.",
      "A free trial lets you see what members actually buy. For qualifying sites, setup is free.",
    ],
    siteTypeValue: "sports-leisure-gym",
    cta: "Request a free trial",
  },
  {
    slug: "hotels-coliving",
    navLabel: "Hotels & co-living",
    title: "Hotels, condominiums & co-living",
    metaTitle: "Hotel Vending Machines Singapore",
    metaDescription:
      "Hotel, condo and co-living vending machines in Singapore with snacks, chilled drinks and forgotten essentials. Free trial for qualifying sites.",
    headline: "A late-night vending machine, without a late-night shop.",
    blurb:
      "Cashless snacks and chilled drinks for condominiums, hotels, serviced residences and co-living in Singapore. Residents can buy at any hour, including a forgotten toiletry or wet wipe, and your team does not have to run the machine.",
    proof: "Typical spots: lift lobbies, clubhouses, mail rooms, side lobbies",
    bullets: [
      "Residents and guests can get a snack or chilled drink outside shop hours, with no night-shift staffing.",
      "We agree a starting mix for your site. Daily necessities such as travel toiletries, sanitary pads or a compact umbrella can sit alongside if residents need them.",
      "A Singapore team you can WhatsApp looks after stocking, restocking and repairs.",
    ],
    siteTypeValue: "hotel-coliving",
    cta: "Request a free trial",
  },
  {
    slug: "schools",
    navLabel: "Schools",
    title: "Schools & campuses",
    metaTitle: "School Vending Machines Singapore",
    metaDescription:
      "School vending machines in Singapore with snacks and chilled drinks after lessons and CCA. Free trial for qualifying school sites.",
    headline: "A vending machine for after CCA.",
    blurb:
      "Snacks and chilled drinks where students already gather after lessons and CCA. Stationery or mints can sit alongside if the school asks. We install, restock and maintain the machine. For qualifying school sites in Singapore.",
    proof: "Typical spots: covered walkways, CCA blocks, boarding houses",
    bullets: [
      "Students can pick up a snack or chilled drink after CCA, without keeping the canteen open.",
      "If your school needs a less-sugar mix, we can talk that through with you.",
      "Your estates team can judge the fit on a free trial. For qualifying sites, setup is free.",
    ],
    siteTypeValue: "school",
    cta: "Request a free trial",
  },
  {
    slug: "dorms",
    navLabel: "Dorms",
    title: "Dorms & hostels",
    metaTitle: "Dorm Vending Machines Singapore",
    metaDescription:
      "Dorm and hostel vending machines in Singapore with snacks and chilled drinks after the canteen closes. Free trial for qualifying sites.",
    headline: "A vending machine for when residents get back late.",
    blurb:
      "Snacks and chilled drinks for hostels and dorms in Singapore, after the canteen closes. Everyday essentials such as toiletries or wet wipes can sit alongside if residents need them. Your operations team does not have to run the machine.",
    proof: "Typical spots: common rooms, lift lobbies, pantry corridors",
    bullets: [
      "Residents can get snacks and chilled drinks after the canteen closes, including on late returns.",
      "The mix can also cover forgotten items such as travel toiletries, wet wipes, mini laundry pods or a USB cable, if that fits the site.",
      "A Singapore team you can WhatsApp looks after restocking and repairs.",
    ],
    siteTypeValue: "dorm-hostel",
    cta: "Request a free trial",
  },
  {
    slug: "offices",
    navLabel: "Offices",
    title: "Offices & business parks",
    metaTitle: "Office Vending Machines Singapore",
    metaDescription:
      "Office pantry vending machines in Singapore with snacks and chilled drinks for early starts and late meetings. Free trial for qualifying sites.",
    headline: "An office pantry vending machine, minus the pantry run.",
    blurb:
      "A pantry machine for CBD offices and business parks in Singapore. Snacks and chilled drinks come first, and stationery or mints can sit with them. We stock it, clean it and repair it. Qualifying sites can try it free first.",
    proof: "Typical spots: pantries, lift lobbies, floors that work late",
    bullets: [
      "Staff can get a snack or chilled drink for early starts, late meetings and weekend work.",
      "Checkout is cashless with PayNow, cards and mobile wallets, so nobody needs coins.",
      "Qualifying sites can try it free first and judge it on real use.",
    ],
    siteTypeValue: "office-business-park",
    cta: "Request a free trial",
  },
  {
    slug: "industrial",
    navLabel: "Industrial",
    title: "Industrial & logistics",
    metaTitle: "Industrial Vending Machines Singapore",
    metaDescription:
      "Warehouse and factory vending machines in Singapore with snacks, chilled drinks and shift essentials. Free trial for qualifying sites.",
    headline: "A break-room vending machine that keeps up with your shifts.",
    blurb:
      "Snacks and chilled drinks for warehouses, factories and logistics sites in Singapore. Work gloves, earplugs or electrolytes can sit beside them if the shift needs it. We restock and maintain the machine, so your team does not have to.",
    proof: "Typical spots: canteen annexes, rest areas, gatehouse corridors",
    bullets: [
      "Break areas stay stocked around shift changes, so people can grab a snack or chilled drink between jobs.",
      "Restocking and repairs stay with us. If something needs a repair, we aim to respond within 24–48 hours.",
      "A free trial comes first for qualifying sites, with setup free.",
    ],
    siteTypeValue: "industrial-logistics",
    cta: "Request a free trial",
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
