const rawSiteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://stockpoint.sg"
).replace(/\/+$/, "");

export const site = {
  name: "StockPoint",
  legalName: "Stockpoint Pte. Ltd.",
  tagline: "Snack & drink vending · Singapore",
  description:
    "A snack and chilled-drink machine for qualifying sites in Singapore, curated with each site and able to carry everyday essentials where they help. Zero setup cost, cashless checkout, restocked and maintained by a local team. The free trial covers utilities.",
  url: rawSiteUrl,
  email: "stockpointsg@gmail.com",
  whatsapp: "6597961116",
  whatsappDisplay: "+65 9796 1116",
  whatsappShort: "9796 1116",
  defaultWhatsAppMessage:
    "Hi StockPoint, I’d like to ask about a free trial for our site.",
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
  { value: "$0", label: "Setup for qualifying sites" },
  { value: "Shelves", label: "Snacks and chilled drinks" },
  { value: "13A", label: "Always-on power point" },
  { value: "100%", label: "Cashless: cards, PayNow, wallets" },
] as const;

export const siteTypes = [
  { value: "sports-leisure-gym", label: "Sports / leisure / gym / studio" },
  { value: "hotel-coliving", label: "Condo / hotel / serviced residence / co-living" },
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
    copy: "Gyms, studios, courts and sports halls that want snacks and chilled drinks where members already walk past, plus chalk, tape or other kit if the venue needs it.",
  },
  {
    slug: "hotels-coliving",
    siteType: "hotel-coliving",
    title: "Hotels, condominiums & co-living",
    copy: "Condominiums, serviced residences and co-living spaces where residents want a snack, a chilled drink, or a forgotten essential without a staffed shop.",
  },
  {
    slug: "schools",
    siteType: "school",
    title: "Schools & campuses",
    copy: "Schools and campuses that want snacks and chilled drinks where students already gather, including after CCA. Stationery or mints can sit alongside if the school asks.",
  },
  {
    slug: "dorms",
    siteType: "dorm-hostel",
    title: "Dorms & hostels",
    copy: "Hostels and dorms where people get back late, the canteen is already shut, and a travel toiletry or wet wipe can save a trip out.",
  },
  {
    slug: "offices",
    siteType: "office-business-park",
    title: "Offices & business parks",
    copy: "Office pantries in the CBD and business parks, for early starts, late meetings and everything in between. Stationery or mints can sit with the snacks and drinks.",
  },
  {
    slug: "industrial",
    siteType: "industrial-logistics",
    title: "Industrial & logistics",
    copy: "Warehouses, factories and logistics sites with break areas that run on shift patterns, and where gloves, earplugs or electrolytes can sit beside the snacks and drinks.",
  },
];

export const menuCategories = {
  snacks: [
    {
      name: "Less-sugar picks",
      detail: "Baked chips, nuts and seeds, or nut-free swaps if your site asks for them.",
    },
    {
      name: "Local favourites",
      detail: "Familiar Singapore snacks people already know.",
    },
    {
      name: "Protein & energy bars",
      detail: "For after a workout or a mid-afternoon break.",
    },
    {
      name: "Everyday classics",
      detail: "Crisps, biscuits and savoury bites people reach for between meetings.",
    },
  ],
  drinks: [
    {
      name: "Chilled soft drinks & water",
      detail: "Still, sparkling and classic cans, kept cold.",
    },
    {
      name: "Less-sugar drinks",
      detail: "Teas, botanical drinks and low-sugar refreshers.",
    },
    {
      name: "Ready-to-drink coffee & tea",
      detail: "Cold cans and bottles for early starts and late shifts.",
    },
    {
      name: "Isotonic drinks",
      detail: "Hydration picks for gyms, studios and sports venues.",
    },
  ],
} as const;

export const beyondRange = [
  {
    title: "Daily necessities and on-the-go essentials",
    copy: "Practical items people forget at home, for condos, hostels, hotels and industrial sites. Travel toiletries, wet wipes, sanitary pads, mini laundry pods, plasters, lozenges, cooling sheets, USB cables and compact umbrellas.",
  },
  {
    title: "Venue-specific consumables",
    copy: "Items matched to the venue. Climbing chalk, athletic tape, grip socks, shuttlecocks, pickleball or padel balls and sweat towels for gyms and sports halls. Work gloves, earplugs and electrolytes for industrial sites. Stationery and mints for offices and schools.",
  },
  {
    title: "E-commerce and local brand distribution",
    copy: "A physical shelf for Singapore DTC, Shopee and TikTok Shop brands, such as skincare minis, sheet masks, supplement sachets, specialty coffee, phone accessories and lifestyle collectibles, reaching real footfall without a traditional shop.",
    cta: {
      label: "Enquire about stocking your products",
      href: "#contact",
    },
  },
] as const;

export const faqs = [
  {
    q: "What does it cost us?",
    a: "Nothing to set up, for qualifying sites. The free trial covers delivery, installation, stocking, restocking, maintenance and utilities. If it works well, revenue share is open for discussion.",
  },
  {
    q: "Who can have a machine?",
    a: "Qualifying sites in Singapore, such as offices, schools, condominiums, sports venues, hostels or dorms, and industrial sites. You need a small indoor or sheltered space, out of rain and direct sun, a standard always-on 13A power point, and access for restocking and maintenance during operating hours. There is no fixed minimum headcount or footfall.",
  },
  {
    q: "How much space and power do we need?",
    a: "Floor space for one vending machine, a small indoor or sheltered spot out of rain and direct sun, and a standard always-on 13A power point nearby. We confirm the spot on a short site visit.",
  },
  {
    q: "How long is the free trial?",
    a: "The trial length is flexible. It is usually 1 to 6 months, agreed with you for your site.",
  },
  {
    q: "What can people pay with?",
    a: "Cards, PayNow and mobile wallets. The machine is cashless, so there is no coin box to empty.",
  },
  {
    q: "What does the machine sell?",
    a: "Snacks and chilled drinks first. With each site we agree a starting mix, which can also include daily necessities or venue-specific items, then adjust it from what sells.",
  },
  {
    q: "Can StockPoint stock items besides snacks and drinks?",
    a: "Yes. Snacks and chilled drinks stay the core of the machine. If your residents, members, students or staff need them, we can also stock daily necessities, venue-specific items, or products from local brands.",
  },
  {
    q: "How often do you restock?",
    a: "Restocking follows sales and stock levels. There is no fixed cadence. If something needs a repair, we aim to respond within 24–48 hours.",
  },
  {
    q: "How do we end the trial?",
    a: "Either party can end the trial with 1 month’s notice. There are no fees or penalties. StockPoint removes the machine at its own cost.",
  },
  {
    q: "Can we change the menu?",
    a: "Yes. We set the mix for your site, starting with snacks and chilled drinks, and change it as we learn what people buy. Daily necessities or venue-specific items can be added if they fit. If you need a nut-free mix, we can talk that through with you.",
  },
] as const;

export const steps = [
  {
    title: "Chat",
    copy: "Tell us about your site, who uses it, and anything the mix needs to avoid.",
  },
  {
    title: "Site visit",
    copy: "We check the spot, the always-on 13A power point and how people move through the space, so the machine goes where it will be used.",
  },
  {
    title: "Install",
    copy: "We deliver, install and fill the shelves with a mix picked for your site, starting with snacks and chilled drinks.",
  },
  {
    title: "We run it",
    copy: "Restocking, payments, repairs and range changes stay with our Singapore team.",
  },
] as const;

export const benefits = [
  {
    title: "Free trial, zero setup cost",
    copy: "For qualifying sites, we install and run the machine so you can judge it on real use. The free trial covers utilities.",
  },
  {
    title: "Fully managed vending",
    copy: "Stocking, restocking, cleaning and repairs stay with us. Your team does not have to look after the machine.",
  },
  {
    title: "Cashless checkout",
    copy: "Cards, PayNow and mobile wallets, so nobody has to hunt for coins.",
  },
  {
    title: "A range that fits your site",
    copy: "We agree the mix with you, starting with snacks and chilled drinks, then add daily necessities or venue-specific items if that is what people need. If you need a nut-free mix, we can talk that through.",
  },
  {
    title: "There when the pantry isn’t",
    copy: "Snacks and chilled drinks for early starts, late shifts and weekends, whenever your space is open. Everyday essentials can sit alongside if the site needs them.",
  },
  {
    title: "A Singapore team you can WhatsApp",
    copy: "Message the Singapore team that runs your machine. You deal with people here, on WhatsApp.",
  },
] as const;
