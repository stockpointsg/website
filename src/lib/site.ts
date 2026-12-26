const rawSiteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://stockpoint.sg"
).replace(/\/+$/, "");

export const site = {
  name: "StockPoint",
  legalName: "Stockpoint Pte. Ltd.",
  tagline: "Snack & drink vending · Singapore",
  description:
    "Try a fully managed snack and chilled-drink vending machine at your Singapore office, school, gym or dorm. Free trial, cashless, restocked by a local team.",
  url: rawSiteUrl,
  email: "stockpointsg@gmail.com",
  whatsapp: "6597961116",
  whatsappDisplay: "+65 9796 1116",
  whatsappShort: "9796 1116",
  defaultWhatsAppMessage:
    "Hi StockPoint — I’d like to ask about a free trial for our site.",
  docs: {
    overview: {
      href: "/docs/Stockpoint_One_Page_Overview.pdf",
      label: "Download one-page overview",
      filename: "Stockpoint_One_Page_Overview.pdf",
    },
    menu: {
      href: "/docs/Stockpoint_Menu_Preview.pdf",
      label: "Download sample menu",
      filename: "Stockpoint_Menu_Preview.pdf",
    },
  },
} as const;

export function whatsappHref(message: string = site.defaultWhatsAppMessage) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const nav = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#benefits", label: "Benefits" },
  { href: "#who-we-serve", label: "Who we serve" },
  { href: "#site-fit", label: "Site fit" },
  { href: "#menu", label: "Menu" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
] as const;

export const highlights = [
  { value: "$0", label: "To set up and trial" },
  { value: "6-tray", label: "Snacks over chilled drinks" },
  { value: "13A", label: "Normal power point" },
  { value: "100%", label: "Cashless: cards, PayNow, wallets" },
] as const;

export const siteTypes = [
  { value: "sports-leisure-gym", label: "Sports / leisure / gym / studio" },
  { value: "hotel-coliving", label: "Hotel / serviced residence / co-living" },
  { value: "school", label: "School / campus" },
  { value: "dorm-hostel", label: "Dorm / hostel" },
  { value: "office-business-park", label: "CBD office / business park" },
  { value: "industrial-logistics", label: "Industrial / logistics" },
  { value: "other", label: "Other" },
] as const;

export type SiteTypeValue = (typeof siteTypes)[number]["value"];

export function getSiteTypeLabel(value: string): string | undefined {
  return siteTypes.find((item) => item.value === value)?.label;
}

export type SegmentSlug =
  | "sports"
  | "hotels-coliving"
  | "schools"
  | "dorms"
  | "offices"
  | "industrial";

export const segments: ReadonlyArray<{
  slug: SegmentSlug;
  siteType: SiteTypeValue;
  title: string;
  copy: string;
}> = [
  {
    slug: "sports",
    siteType: "sports-leisure-gym",
    title: "Sports, leisure & gyms",
    copy: "Gyms, studios, courts and bouldering halls that want cold drinks and recovery snacks where members already walk past.",
  },
  {
    slug: "hotels-coliving",
    siteType: "hotel-coliving",
    title: "Hotels & co-living",
    copy: "Serviced residences and co-living spaces where guests want a snack or a cold drink at any hour, without a staffed shop.",
  },
  {
    slug: "schools",
    siteType: "school",
    title: "Schools & campuses",
    copy: "International schools, JCs, ITEs, polys, universities and private schools, with nut-free menus where needed.",
  },
  {
    slug: "dorms",
    siteType: "dorm-hostel",
    title: "Dorms & hostels",
    copy: "Hostels and resident floors where people get back late and the canteen is already shut.",
  },
  {
    slug: "offices",
    siteType: "office-business-park",
    title: "Offices & business parks",
    copy: "Office pantries in the CBD and business parks, for early starts, late meetings and everything in between.",
  },
  {
    slug: "industrial",
    siteType: "industrial-logistics",
    title: "Industrial & logistics",
    copy: "Warehouses, factories and logistics hubs with break areas that run on shift patterns.",
  },
];

export const menuCategories = {
  snacks: [
    {
      name: "Healthier bites & less-sugar picks",
      detail: "Baked chips, nuts and seeds (or nut-free swaps), and lighter options",
    },
    {
      name: "Local favourites",
      detail: "Familiar Singapore snacks that sell steadily all week",
    },
    {
      name: "Protein & energy bars",
      detail: "For after a workout or the mid-afternoon slump",
    },
    {
      name: "Everyday classics",
      detail: "Crisps, biscuits and savoury bites people reach for between meetings",
    },
  ],
  drinks: [
    {
      name: "Chilled soft drinks & water",
      detail: "Still, sparkling and classic cans, kept cold around the clock",
    },
    {
      name: "Less-sugar & functional drinks",
      detail: "Healthier-choice teas, botanical drinks and low-sugar refreshers",
    },
    {
      name: "Ready-to-drink coffee & tea",
      detail: "Cold cans and bottles for early starts and late shifts",
    },
    {
      name: "Isotonic & recovery drinks",
      detail: "Hydration picks for gyms, studios and sports venues",
    },
  ],
} as const;

export const faqs = [
  {
    q: "What does it cost us?",
    a: "Nothing to start. The free trial covers delivery, installation, stocking, restocking, maintenance and the machine’s power. If it works well for your site, we’ll talk through keeping it in place.",
  },
  {
    q: "How much space and power do we need?",
    a: "Floor space for one 6-tray snack and drink combo machine, plus a normal 13A power point nearby. We confirm the spot during a short site check.",
  },
  {
    q: "What can people pay with?",
    a: "Cards, PayNow and mobile wallets. The machine is fully cashless, so there’s no coin box to empty and nobody needs small change.",
  },
  {
    q: "What does the machine sell?",
    a: "Packaged snacks and chilled drinks only. We agree the starting mix with you, including healthier and less-sugar picks, then adjust it from what actually sells.",
  },
  {
    q: "How often do you restock?",
    a: "On a schedule set around your foot traffic, then fine-tuned from sales and your feedback so the popular items don’t run out.",
  },
  {
    q: "Is there a long contract?",
    a: "No lock-in to start. You try the machine first, and we only discuss anything longer once you’re happy with how it’s going.",
  },
  {
    q: "Can we change the menu?",
    a: "Yes. Each menu is set for your site and changed as we learn what people buy. Special needs, like nut-free for schools, are part of the conversation from day one.",
  },
] as const;

export const steps = [
  {
    title: "Chat",
    copy: "Tell us about your site, who uses it, and anything the menu needs to avoid.",
  },
  {
    title: "Site check",
    copy: "We look at the spot, the power point and the foot traffic, so the machine goes where people actually pass.",
  },
  {
    title: "Install",
    copy: "We deliver, install and fill it with a mix of snacks and chilled drinks picked for your site.",
  },
  {
    title: "We run it",
    copy: "Restocking, payments, repairs and menu changes stay with our Singapore team.",
  },
] as const;

export const benefits = [
  {
    title: "Free trial, nothing upfront",
    copy: "We install and run the machine so you can judge it on real use, not a sales pitch.",
  },
  {
    title: "Fully managed vending",
    copy: "Stocking, restocking, cleaning and repairs stay with us. Your team never has to look after it.",
  },
  {
    title: "Cashless checkout",
    copy: "Cards, PayNow and mobile wallets, so nobody has to hunt for coins.",
  },
  {
    title: "A menu that fits your site",
    copy: "We agree the range with you, then adjust it from what sells, including nut-free menus for schools.",
  },
  {
    title: "There when the pantry isn’t",
    copy: "Snacks and cold drinks for early starts, late shifts and weekends, whenever your space is open.",
  },
  {
    title: "A local team on WhatsApp",
    copy: "Message the Singapore team that runs your machine directly. No call centre, no ticket queue.",
  },
] as const;
