/** Formats a stored timestamp in Lagos time, e.g. "Tue 8 Dec, 10:42 AM". */
export function formatLagos(iso: string): string {
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}
