// Fixed event information shown across the site.
// Prices here are for display only — the database calculates the real amount.

export const EVENT = {
  name: "The Forge Beach Hangout",
  tagline: "Connect • Fellowship • Grow in Christ",
  dateLabel: "Sunday, 20 December 2026",
  timeLabel: "2:00 PM (West Africa Time)",
  startsAtIso: "2026-12-20T14:00:00+01:00",
  venue: "Debojo Palm Resorts",
  address: "Debojo Village, Ibeju-Lekki, Lagos State, Nigeria",
  plusCode: "CRQM+M79",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=CRQM%2BM79%2C+Debojo+Village%2C+Lekki%2C+Lagos",
  description:
    "An exciting potluck-themed beach hangout bringing our community together through fun activities, games, meaningful conversations and fellowship.",
} as const;

export const PRICES = {
  generalNaira: 5000,
  childNaira: 2000,
  vipTableNaira: 50000,
  maxChildren: 5,
  maxVipTables: 5,
} as const;

export const PAYMENT_ACCOUNT = {
  bank: "OPay",
  accountNumber: "8103323601",
  accountName: "Akpan Etimbuk Saviour",
} as const;

export const GROUPS = [
  { name: "Jehovah Jireh", meaning: "The Lord will provide", colour: "#F5B700" },
  { name: "Jehovah Rapha", meaning: "The Lord who heals", colour: "#1FA67A" },
  { name: "Jehovah Nissi", meaning: "The Lord is my banner", colour: "#E4572E" },
  { name: "Jehovah Shalom", meaning: "The Lord is peace", colour: "#2E86DE" },
  { name: "Jehovah Shammah", meaning: "The Lord is there", colour: "#8E44AD" },
  { name: "Jehovah Tsidkenu", meaning: "The Lord our righteousness", colour: "#0F1B3D" },
] as const;

export function generalTotal(children: number): number {
  return PRICES.generalNaira + children * PRICES.childNaira;
}

export function vipTotal(tables: number): number {
  return tables * PRICES.vipTableNaira;
}

export function naira(amount: number): string {
  return "₦" + amount.toLocaleString("en-NG");
}
