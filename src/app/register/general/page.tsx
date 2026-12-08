import type { Metadata } from "next";
import { RegisterPage } from "@/components/register-page";
import { EVENT } from "@/lib/event";

export const metadata: Metadata = { title: `Register — ${EVENT.name}` };

export default function GeneralRegistrationPage() {
  return <RegisterPage category="general" />;
}
