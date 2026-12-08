import type { AdminRegistration } from "./admin-data";

export type Filters = { q?: string; cat?: string; status?: string; group?: string };

export function applyFilters(regs: AdminRegistration[], f: Filters): AdminRegistration[] {
  const q = (f.q ?? "").trim().toLowerCase();
  const digits = q.replace(/[^0-9]/g, "");
  return regs.filter((r) => {
    if (f.cat && f.cat !== "all" && r.category !== f.cat) return false;
    if (f.status && f.status !== "all" && r.status !== f.status) return false;
    if (f.group && f.group !== "all" && r.groupName !== f.group) return false;
    if (!q) return true;
    return (
      r.fullName.toLowerCase().includes(q) ||
      r.code.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      (digits.length >= 4 && r.phone.replace(/[^0-9]/g, "").includes(digits)) ||
      r.children.some((c) => c.toLowerCase().includes(q))
    );
  });
}
