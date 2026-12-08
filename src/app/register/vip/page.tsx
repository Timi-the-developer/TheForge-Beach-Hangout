import type { Metadata } from "next";
import { RegisterPage } from "@/components/register-page";
import { EVENT } from "@/lib/event";

export const metadata: Metadata = { title: `VIP Senior Men — ${EVENT.name}` };

export default function VipRegistrationPage() {
  return <RegisterPage category="vip" />;
}
