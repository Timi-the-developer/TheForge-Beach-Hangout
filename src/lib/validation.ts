import { z } from "zod";
import { PRICES } from "./event";

/** Normalises Nigerian phone numbers: strips spaces/dashes, keeps a leading +. */
export function normalisePhone(raw: string): string {
  const trimmed = raw.trim();
  const plus = trimmed.startsWith("+") ? "+" : "";
  return plus + trimmed.replace(/[^0-9]/g, "");
}

const name = z
  .string()
  .trim()
  .min(2, "Please enter your full name")
  .max(120, "Name is too long");

const email = z.string().trim().toLowerCase().email("Please enter a valid email address").max(200);

const phone = z
  .string()
  .transform(normalisePhone)
  .refine((v) => /^\+?[0-9]{10,15}$/.test(v), "Please enter a valid phone number, e.g. 08031234567");

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Please keep this under ${max} characters`)
    .optional()
    .transform((v) => (v ? v : undefined));

const consent = z.literal(true, { error: "Please tick the box to confirm" });

export const generalSchema = z
  .object({
    category: z.literal("general"),
    idempotencyKey: z.uuid(),
    fullName: name,
    email,
    phone,
    childCount: z.coerce
      .number()
      .int()
      .min(0)
      .max(PRICES.maxChildren, `A maximum of ${PRICES.maxChildren} children per registration`),
    children: z.array(z.string().trim().min(1, "Please enter the child's name").max(120)),
    potluckContribution: optionalText(500),
    additionalInfo: optionalText(1000),
    consent,
  })
  .refine((v) => v.children.length === v.childCount, {
    message: "Please enter a name for each child",
    path: ["children"],
  });

export const vipSchema = z.object({
  category: z.literal("vip"),
  idempotencyKey: z.uuid(),
  fullName: name,
  email,
  phone,
  tableCount: z.coerce
    .number()
    .int()
    .min(1, "Please choose at least one table")
    .max(PRICES.maxVipTables, `A maximum of ${PRICES.maxVipTables} tables per registration`),
  vipDetails: optionalText(1000),
  additionalInfo: optionalText(1000),
  consent,
});

export const registrationSchema = z.discriminatedUnion("category", [generalSchema, vipSchema]);
export type RegistrationInput = z.input<typeof registrationSchema>;

export const proofSchema = z.object({
  token: z.string().min(20).max(64),
  reference: z
    .string()
    .trim()
    .min(3, "Please enter the transaction reference from your receipt")
    .max(100),
  senderName: z.string().trim().min(2, "Please enter the name on the account you paid from").max(120),
  amountPaid: z.coerce.number().int().positive("Please enter the amount you transferred").max(10_000_000),
  receiptPath: z.string().min(10).max(300),
});
export type ProofInput = z.input<typeof proofSchema>;

export const RECEIPT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "application/pdf",
] as const;
export const RECEIPT_MAX_BYTES = 5 * 1024 * 1024;
