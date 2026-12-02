import { z } from "zod";
import { PERSONAL_MESSAGE_MAX_LENGTH } from "./catalog";

export const normalizePhone = (v: string) => v.replace(/[\s.\-()]/g, "");

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export const customerSchema = z.object({
  fullName: z.string().trim().min(2, "Vui lòng nhập họ và tên").max(80, "Họ và tên quá dài"),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => /^(0\d{9}|\+84\d{9})$/.test(normalizePhone(v)),
      "Số điện thoại Việt Nam gồm 10 số bắt đầu bằng 0 hoặc +84 theo sau bởi 9 số",
    ),
  email: z.string().trim().email("Email chưa đúng định dạng").max(120),
  address: z.string().trim().min(3, "Vui lòng chọn địa chỉ nhận hàng từ danh sách gợi ý").max(300),
  addressDetail: z.string().trim().max(160, "Địa chỉ chi tiết tối đa 160 ký tự").default(""),
  deliveryLat: z.number().finite().min(-90).max(90).nullable(),
  deliveryLng: z.number().finite().min(-180).max(180).nullable(),
  deliveryDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Vui lòng chọn ngày giao hàng"),
  deliveryTime: z.string().trim().regex(/^\d{2}:\d{2}$/, "Vui lòng chọn giờ giao hàng"),
  cardMessage: z
    .string()
    .trim()
    .max(PERSONAL_MESSAGE_MAX_LENGTH, `Lời nhắn tối đa ${PERSONAL_MESSAGE_MAX_LENGTH} ký tự`),
  messageFont: z.enum(["dancing-script", "pacifico", "charm"]).default("dancing-script"),
  qrLink: z
    .string()
    .trim()
    .max(500, "Liên kết quá dài")
    .refine(isValidHttpUrl, "Liên kết QR Memory phải bắt đầu bằng http:// hoặc https://"),
  note: z.string().trim().max(400, "Ghi chú tối đa 400 ký tự"),
});

export type CustomerInfo = z.infer<typeof customerSchema>;

export const EMPTY_CUSTOMER: CustomerInfo = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
  addressDetail: "",
  deliveryLat: null,
  deliveryLng: null,
  deliveryDate: "",
  deliveryTime: "",
  cardMessage: "",
  messageFont: "dancing-script",
  qrLink: "",
  note: "",
};

export const selectionSchema = z.object({
  line: z.enum(["card", "single", "signature"]),
  cardDesign: z.enum(["rose-whisper", "velvet-letter", "meadow-note", "coral-sun"]),
  flower: z.enum(["lily", "rose", "tulip", "sunflower", "hydrangea"]),
  signature: z.enum(["velvet-hour", "coral-reverie", "ivory-muse"]),
  packaging: z.enum(["bag", "round", "rect"]),
  withMessage: z.boolean(),
  qrMemory: z.boolean(),
});

export type EmailStatus = "sent" | "not_configured" | "failed";

export interface PlacedOrder {
  orderCode: string;
  lookupToken?: string;
  createdAt: string;
  selection: z.infer<typeof selectionSchema>;
  customer: CustomerInfo;
  distanceKm: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  status?: string;
  emailStatus: EmailStatus;
}
