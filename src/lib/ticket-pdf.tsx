import "server-only";
import QRCode from "qrcode";
import { Document, Page, View, Text, Image, Link, StyleSheet, renderToBuffer } from "@react-pdf/renderer";
import { EVENT } from "./event";
import { LOGO_MARK_WHITE_PNG } from "./ticket-assets";
import type { PublicRegistration } from "./registrations";

const NAVY = "#0b1736";
const GOLD = "#ffd23f";
const SAND = "#fff6e3";
const INK_SOFT = "#5b6479";

const s = StyleSheet.create({
  page: { backgroundColor: SAND, fontFamily: "Helvetica", color: NAVY, padding: 0 },
  head: { backgroundColor: NAVY, paddingVertical: 18, paddingHorizontal: 24, flexDirection: "row", alignItems: "center" },
  logo: { width: 44, height: 36, marginRight: 12 },
  brandTop: { color: "#ffffff", fontSize: 9, fontFamily: "Helvetica-Bold", letterSpacing: 2 },
  brandName: { color: GOLD, fontSize: 16, fontFamily: "Helvetica-Bold", marginTop: 2 },
  badge: { marginLeft: "auto", backgroundColor: GOLD, color: NAVY, fontSize: 9, fontFamily: "Helvetica-Bold", paddingVertical: 5, paddingHorizontal: 10, borderRadius: 10, letterSpacing: 1 },
  badgeVip: { marginLeft: "auto", backgroundColor: "#000000", color: GOLD, borderWidth: 1, borderColor: GOLD, fontSize: 9, fontFamily: "Helvetica-Bold", paddingVertical: 5, paddingHorizontal: 10, borderRadius: 10, letterSpacing: 1 },
  body: { paddingHorizontal: 24, paddingTop: 20 },
  label: { fontSize: 8, fontFamily: "Helvetica-Bold", color: INK_SOFT, letterSpacing: 1.5 },
  name: { fontSize: 22, fontFamily: "Helvetica-Bold", marginTop: 3 },
  code: { fontSize: 12, fontFamily: "Courier-Bold", marginTop: 4 },
  card: { backgroundColor: "#ffffff", borderRadius: 12, padding: 14, marginTop: 14 },
  row: { flexDirection: "row", marginBottom: 8 },
  cellLabel: { width: 82, fontSize: 9, color: INK_SOFT },
  cellValue: { flex: 1, fontSize: 10, fontFamily: "Helvetica-Bold" },
  link: { color: "#0e8fa1", fontSize: 9, textDecoration: "underline" },
  qrWrap: { alignItems: "center", marginTop: 16 },
  qr: { width: 170, height: 170 },
  qrNote: { fontSize: 9, color: INK_SOFT, marginTop: 6 },
  confirmed: { marginTop: 14, alignSelf: "center", backgroundColor: "#d4f6ea", color: "#0b6b4f", fontSize: 10, fontFamily: "Helvetica-Bold", paddingVertical: 6, paddingHorizontal: 14, borderRadius: 12 },
  foot: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: NAVY, paddingVertical: 10, alignItems: "center" },
  footText: { color: GOLD, fontSize: 9, fontFamily: "Helvetica-Bold", letterSpacing: 1 },
});

function Row({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return (
    <View style={s.row}>
      <Text style={s.cellLabel}>{label}</Text>
      <View style={{ flex: 1 }}>
        {value ? <Text style={s.cellValue}>{value}</Text> : null}
        {children}
      </View>
    </View>
  );
}

/** Builds the ticket PDF. The QR code holds only the secret ticket token — no personal details. */
export async function renderTicketPdf(reg: PublicRegistration): Promise<Buffer> {
  if (!reg.ticket) throw new Error("No ticket for this registration");
  const qr = await QRCode.toDataURL(reg.ticket.qrToken, { errorCorrectionLevel: "M", margin: 1, width: 600 });
  const isVip = reg.category === "vip";

  const doc = (
    <Document title={`${EVENT.name} ticket ${reg.ticket.code}`} author="The Forge">
      <Page size={[420, 640]} style={s.page}>
        <View style={s.head}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image src={LOGO_MARK_WHITE_PNG} style={s.logo} />
          <View>
            <Text style={s.brandTop}>THE FORGE</Text>
            <Text style={s.brandName}>Beach Hangout</Text>
          </View>
          <Text style={isVip ? s.badgeVip : s.badge}>{isVip ? "VIP · SENIOR MEN" : "GENERAL"}</Text>
        </View>

        <View style={s.body}>
          <Text style={s.label}>{isVip ? "VIP GUEST / TABLE REPRESENTATIVE" : "ATTENDEE"}</Text>
          <Text style={s.name}>{reg.fullName}</Text>
          <Text style={s.code}>Ticket ID: {reg.ticket.code}</Text>

          <View style={s.card}>
            <Row label="Event" value={EVENT.name} />
            <Row label="Date & time" value={`${EVENT.dateLabel}, 2:00 PM (WAT)`} />
            <Row label="Venue" value={EVENT.venue} />
            <Row label="Address" value={EVENT.address} />
            <Row label="Directions">
              <Link src={EVENT.mapsUrl} style={s.link}>
                Open in Google Maps
              </Link>
            </Row>
            {isVip ? (
              <>
                <Row label="Category" value="VIP · Senior Men" />
                <Row label="Table reference" value={`${reg.ticket.code} · ${reg.tableCount} table${reg.tableCount > 1 ? "s" : ""}`} />
              </>
            ) : (
              <>
                <Row label="Group" value={reg.groupName ?? "—"} />
                <Row
                  label="Children"
                  value={reg.childCount === 0 ? "None" : `${reg.childCount}: ${reg.children.join(", ")}`}
                />
              </>
            )}
            <Row label="Payment" value={`Confirmed · NGN ${reg.amountDueNaira.toLocaleString("en-NG")}`} />
          </View>

          <View style={s.qrWrap}>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <Image src={qr} style={s.qr} />
            <Text style={s.qrNote}>Show this code at the entrance</Text>
          </View>
        </View>

        <View style={s.foot}>
          <Text style={s.footText}>CONNECT · FELLOWSHIP · GROW IN CHRIST</Text>
        </View>
      </Page>
    </Document>
  );
  return renderToBuffer(doc);
}

/** SVG QR code for showing the ticket on the web page. */
export async function ticketQrSvg(qrToken: string): Promise<string> {
  return QRCode.toString(qrToken, { type: "svg", errorCorrectionLevel: "M", margin: 1, color: { dark: "#0b1736", light: "#ffffff" } });
}
