import { z } from "zod";

const phoneDigits = (v: string) => v.replace(/[\s.\-()]/g, "");

export const customerSchema = z.object({
  fullName: z.string().trim().min(2, "Vui lòng nhập họ và tên").max(80, "Họ và tên quá dài"),
  phone: z
    .string()
    .trim()
    .refine((v) => /^(0|\+84)\d{9,10}$/.test(phoneDigits(v)), "Số điện thoại chưa đúng định dạng"),
  email: z.string().trim().email("Email chưa đúng định dạng").max(120),
  address: z.string().trim().min(8, "Vui lòng nhập địa chỉ nhận hàng đầy đủ").max(240),
  deliveryDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Vui lòng chọn ngày giao hàng"),
  deliveryTime: z.string().trim().regex(/^\d{2}:\d{2}$/, "Vui lòng chọn giờ giao hàng"),
  cardMessage: z.string().trim().max(300, "Lời nhắn tối đa 300 ký tự"),
  qrLink: z.string().trim().max(300),
  note: z.string().trim().max(400, "Ghi chú tối đa 400 ký tự"),
});

export type CustomerInfo = z.infer<typeof customerSchema>;

export const EMPTY_CUSTOMER: CustomerInfo = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
  deliveryDate: "",
  deliveryTime: "",
  cardMessage: "",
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
  createdAt: string;
  selection: z.infer<typeof selectionSchema>;
  customer: CustomerInfo;
  distanceKm: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  emailStatus: EmailStatus;
}
