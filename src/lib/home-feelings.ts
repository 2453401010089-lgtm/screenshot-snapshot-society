import { computeOrder, DEFAULT_SELECTION, type Selection } from "./catalog";

export type FeelingId = "love" | "gratitude" | "apology" | "self";

export interface Feeling {
  id: FeelingId;
  /** English editorial title. */
  title: string;
  /** Vietnamese name of the feeling. */
  name: string;
  message: string;
  selection: Selection;
  /** Width / height of the supplied product photo, so the frame never crops it. */
  ratio: number;
}

const pick = (s: Partial<Selection>): Selection => ({
  ...DEFAULT_SELECTION,
  ...s,
  withMessage: false,
  qrMemory: false,
});

/** Chapter 02: four feelings, four clearly different real arrangements from the catalog. */
export const FEELINGS: readonly Feeling[] = [
  {
    id: "love",
    title: "LOVE",
    name: "Tỏ tình và yêu thương",
    message:
      "Có những lời thương chỉ cần một sắc đỏ để nói thay. Hãy gửi đi khi trái tim đã sẵn sàng.",
    selection: pick({ line: "signature", signature: "velvet-hour", packaging: "bag" }),
    ratio: 1044 / 1400,
  },
  {
    id: "gratitude",
    title: "GRATITUDE",
    name: "Tri ân và biết ơn",
    message:
      "Một lời cảm ơn được gói ghém thật chỉn chu, dành cho người đã lặng lẽ ở bên bạn.",
    selection: pick({ line: "signature", signature: "ivory-muse", packaging: "rect" }),
    ratio: 1050 / 1400,
  },
  {
    id: "apology",
    title: "FORGIVENESS",
    name: "Xin lỗi và hàn gắn",
    message:
      "Sắc trắng và xanh dịu như một khoảng lặng, để lời xin lỗi được nói ra thật nhẹ nhàng.",
    selection: pick({ line: "signature", signature: "coral-reverie", packaging: "round" }),
    ratio: 1050 / 1400,
  },
  {
    id: "self",
    title: "SELF-LOVE",
    name: "Vỗ về bản thân",
    message:
      "Một tấm thiệp hoa nhỏ đặt trên bàn, nhắc bạn rằng chính mình cũng xứng đáng được nâng niu.",
    selection: pick({ line: "card", cardDesign: "card-13" }),
    ratio: 1,
  },
];

export function feelingProduct(feeling: Feeling) {
  const order = computeOrder(feeling.selection);
  return {
    image: order.image,
    line: order.productName,
    name: order.variantValue,
    packaging: order.packagingLabel,
    price: order.total,
  };
}
