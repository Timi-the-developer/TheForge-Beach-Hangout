// Ready-made WhatsApp messages for organisers. Opens WhatsApp with the text filled in;
// the organiser still presses Send themselves.

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://theforgebeachhangout.netlify.app"
).replace(/\/+$/, "");

/** 08031234567 / +234 803 123 4567 / 2348031234567 → 2348031234567 */
export function whatsappNumber(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, "");
  if (digits.startsWith("234")) return digits;
  if (digits.startsWith("0") && digits.length === 11) return "234" + digits.slice(1);
  return digits;
}

export function registrationLink(statusToken: string): string {
  return `${SITE_URL}/r/${statusToken}`;
}

function wa(phone: string, text: string): string {
  return `https://wa.me/${whatsappNumber(phone)}?text=${encodeURIComponent(text)}`;
}

export function confirmedMessageUrl(p: {
  phone: string;
  fullName: string;
  code: string;
  statusToken: string;
  groupName: string | null;
  category: "general" | "vip";
}): string {
  const first = p.fullName.trim().split(/\s+/)[0];
  const lines = [
    `Hello ${first}, your payment for The Forge Beach Hangout is confirmed!`,
    "",
    `Your ticket (${p.code}) is ready here:`,
    registrationLink(p.statusToken),
    "",
    p.category === "general" && p.groupName ? `You're in ${p.groupName}.` : "Your VIP table is reserved.",
    "Please show the QR code on your ticket at the entrance.",
    "",
    "See you on Sunday 20 December, 2:00 PM at Debojo Palm Resorts, Ibeju-Lekki.",
  ];
  return wa(p.phone, lines.join("\n"));
}

export function rejectedMessageUrl(p: {
  phone: string;
  fullName: string;
  statusToken: string;
  reason: string | null;
}): string {
  const first = p.fullName.trim().split(/\s+/)[0];
  const lines = [
    `Hello ${first}, we couldn't confirm your payment for The Forge Beach Hangout${p.reason ? ` (${p.reason})` : ""}.`,
    "",
    "Please check your transfer and upload your screenshot again here:",
    registrationLink(p.statusToken),
  ];
  return wa(p.phone, lines.join("\n"));
}
