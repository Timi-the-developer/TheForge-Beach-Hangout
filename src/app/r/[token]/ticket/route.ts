import { getRegistrationByToken } from "@/lib/registrations";
import { renderTicketPdf } from "@/lib/ticket-pdf";

/** Downloads the PDF ticket. Only works through the attendee's private link, and only once confirmed. */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const reg = await getRegistrationByToken(token);
  if (!reg || !reg.ticket) {
    return new Response("Your ticket isn't ready yet. It appears once your payment is confirmed.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  const pdf = await renderTicketPdf(reg);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Forge-Beach-Hangout-ticket-${reg.ticket.code}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
