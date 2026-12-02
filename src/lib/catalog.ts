import heroBloom from "@/assets/hero-bloom.webp";
import collectionCard from "@/assets/collection-card.webp";
import collectionSingle from "@/assets/collection-single.webp";
import collectionSignature from "@/assets/collection-signature.webp";

import cardVelvet from "@/assets/products/card-velvet-letter.webp";
import cardMeadow from "@/assets/products/card-meadow-note.webp";
import cardCoral from "@/assets/products/card-coral-sun.webp";

import lilyBag from "@/assets/products/single-lily-bag.webp";
import lilyRound from "@/assets/products/single-lily-round.webp";
import lilyRect from "@/assets/products/single-lily-rect.webp";
import roseBag from "@/assets/products/single-rose-bag.webp";
import roseRound from "@/assets/products/single-rose-round.webp";
import roseRect from "@/assets/products/single-rose-rect.webp";
import tulipBag from "@/assets/products/single-tulip-bag.webp";
import tulipRound from "@/assets/products/single-tulip-round.webp";
import tulipRect from "@/assets/products/single-tulip-rect.webp";
import sunBag from "@/assets/products/single-sunflower-bag.webp";
import sunRound from "@/assets/products/single-sunflower-round.webp";
import sunRect from "@/assets/products/single-sunflower-rect.webp";
import hydBag from "@/assets/products/single-hydrangea-bag.webp";
import hydRound from "@/assets/products/single-hydrangea-round.webp";
import hydRect from "@/assets/products/single-hydrangea-rect.webp";

import velvetBag from "@/assets/products/signature-velvet-bag.webp";
import velvetRound from "@/assets/products/signature-velvet-round.webp";
import velvetRect from "@/assets/products/signature-velvet-rect.webp";
import coralBag from "@/assets/products/signature-coral-bag.webp";
import coralRound from "@/assets/products/signature-coral-round.webp";
import coralRect from "@/assets/products/signature-coral-rect.webp";
import ivoryBag from "@/assets/products/signature-ivory-bag.webp";
import ivoryRound from "@/assets/products/signature-ivory-round.webp";
import ivoryRect from "@/assets/products/signature-ivory-rect.webp";

export type LineId = "card" | "single" | "signature";
export type PackagingId = "bag" | "round" | "rect";
export type FlowerId = "lily" | "rose" | "tulip" | "sunflower" | "hydrangea";
export type CardDesignId = "rose-whisper" | "velvet-letter" | "meadow-note" | "coral-sun";
export type SignatureId = "velvet-hour" | "coral-reverie" | "ivory-muse";
export type MessageFontId = "dancing-script" | "pacifico" | "charm";

export const QR_MEMORY_PRICE = 35000;
export const CARD_PRICE = 239000;
export const PERSONAL_MESSAGE_MAX_LENGTH = 100;

export const MESSAGE_FONTS: Record<MessageFontId, { label: string; cssFamily: string; sample: string }> = {
  "dancing-script": {
    label: "Nét viết mềm mại",
    cssFamily: "'Dancing Script', cursive",
    sample: "Gửi bạn một chút dịu dàng hôm nay.",
  },
  pacifico: {
    label: "Nét cọ lãng mạn",
    cssFamily: "'Pacifico', cursive",
    sample: "Cảm ơn vì đã luôn ở bên cạnh.",
  },
  charm: {
    label: "Nét thư pháp thanh lịch",
    cssFamily: "'Charm', cursive",
    sample: "Chúc những điều đẹp nhất sẽ nở rộ.",
  },
};
export const MESSAGE_FONT_ORDER: MessageFontId[] = ["dancing-script", "pacifico", "charm"];

export const PACKAGING: Record<PackagingId, { label: string; note: string }> = {
  bag: { label: "Túi mica có quai", note: "Nhẹ nhàng, dễ cầm tay" },
  round: { label: "Hộp mica tròn", note: "Mềm mại, tinh tế" },
  rect: { label: "Hộp mica chữ nhật", note: "Sang trọng, trang nghiêm" },
};

export const PACKAGING_PRICES: Record<"single" | "signature", Record<PackagingId, number>> = {
  single: { bag: 299000, round: 399000, rect: 499000 },
  signature: { bag: 459000, round: 699000, rect: 799000 },
};

export const PACKAGING_ORDER: PackagingId[] = ["bag", "round", "rect"];

export const LINES: Record<
  LineId,
  { name: string; tagline: string; description: string; cover: string; fromPrice: number }
> = {
  card: {
    name: "BLOOM CARD",
    tagline: "Một tấm thiệp hoa thiết kế sẵn",
    description:
      "Thiệp hoa được thiết kế sẵn theo từng mẫu riêng của MADE TO BLOOM. Bạn chỉ cần chọn mẫu thiệp phù hợp với cảm xúc mình muốn gửi.",
    cover: collectionCard,
    fromPrice: CARD_PRICE,
  },
  single: {
    name: "SINGLE BLOOM",
    tagline: "Chỉ một bông hoa, trọn vẹn một lời muốn nói",
    description:
      "Chọn một trong năm loại hoa và một kiểu bao bì mica trong suốt. Mỗi sản phẩm chỉ có duy nhất một loại hoa, để cảm xúc được nói ra thật rõ ràng.",
    cover: collectionSingle,
    fromPrice: PACKAGING_PRICES.single.bag,
  },
  signature: {
    name: "SIGNATURE BLOOM",
    tagline: "Những bản phối do MADE TO BLOOM thiết kế",
    description:
      "Các mẫu hoa phối sẵn mang dấu ấn riêng của thương hiệu. Bạn chọn mẫu hoa yêu thích và kiểu bao bì, phần còn lại để chúng tôi chăm chút.",
    cover: collectionSignature,
    fromPrice: PACKAGING_PRICES.signature.bag,
  },
};

export const LINE_ORDER: LineId[] = ["card", "single", "signature"];

export const CARD_DESIGNS: Record<CardDesignId, { name: string; mood: string; image: string }> = {
  "rose-whisper": {
    name: "ROSE WHISPER",
    mood: "Hồng phấn và lá đỏ rượu, dịu dàng như một lời thì thầm.",
    image: collectionCard,
  },
  "velvet-letter": {
    name: "VELVET LETTER",
    mood: "Cánh hồng đỏ rượu xếp thành trái tim, dành cho người thương.",
    image: cardVelvet,
  },
  "meadow-note": {
    name: "MEADOW NOTE",
    mood: "Sắc hoa đồng nội nhẹ nhàng, trong trẻo như một buổi sáng sớm.",
    image: cardMeadow,
  },
  "coral-sun": {
    name: "CORAL SUN",
    mood: "Vòng hoa san hô và cam ấm, gửi đi niềm vui và lời chúc mừng.",
    image: cardCoral,
  },
};
export const CARD_ORDER: CardDesignId[] = ["rose-whisper", "velvet-letter", "meadow-note", "coral-sun"];

export const FLOWERS: Record<
  FlowerId,
  { name: string; vi: string; meaning: string; images: Record<PackagingId, string> }
> = {
  lily: {
    name: "LILY",
    vi: "Hoa ly",
    meaning: "Sự thuần khiết và lời chúc bình an.",
    images: { bag: lilyBag, round: lilyRound, rect: lilyRect },
  },
  rose: {
    name: "ROSE",
    vi: "Hoa hồng",
    meaning: "Tình yêu sâu đậm và sự trân trọng.",
    images: { bag: roseBag, round: roseRound, rect: roseRect },
  },
  tulip: {
    name: "TULIP",
    vi: "Hoa tulip",
    meaning: "Một khởi đầu mới đầy dịu dàng.",
    images: { bag: tulipBag, round: tulipRound, rect: tulipRect },
  },
  sunflower: {
    name: "SUNFLOWER",
    vi: "Hoa hướng dương",
    meaning: "Niềm tin, sự lạc quan và ấm áp.",
    images: { bag: sunBag, round: sunRound, rect: sunRect },
  },
  hydrangea: {
    name: "HYDRANGEA",
    vi: "Hoa cẩm tú cầu",
    meaning: "Lời cảm ơn chân thành từ trái tim.",
    images: { bag: hydBag, round: hydRound, rect: hydRect },
  },
};
export const FLOWER_ORDER: FlowerId[] = ["lily", "rose", "tulip", "sunflower", "hydrangea"];

export const SIGNATURES: Record<
  SignatureId,
  { name: string; notes: string; mood: string; images: Record<PackagingId, string> }
> = {
  "velvet-hour": {
    name: "VELVET HOUR",
    notes: "Hồng đỏ rượu, mao lương đỏ thẫm, cúc tận tím mận",
    mood: "Sâu lắng và nồng nàn, cho những lời yêu chưa kịp nói.",
    images: { bag: velvetBag, round: velvetRound, rect: velvetRect },
  },
  "coral-reverie": {
    name: "CORAL REVERIE",
    notes: "Mao lương san hô, hồng đào, cẩm chướng mơ",
    mood: "Rạng rỡ và ấm áp, dành cho ngày vui và lời chúc mừng.",
    images: { bag: coralBag, round: coralRound, rect: coralRect },
  },
  "ivory-muse": {
    name: "IVORY MUSE",
    notes: "Hồng ngà, cát tường trắng, mẫu đơn hồng phấn",
    mood: "Thanh khiết và nhẹ nhàng, như một lời cảm ơn dịu dàng.",
    images: { bag: ivoryBag, round: ivoryRound, rect: ivoryRect },
  },
};
export const SIGNATURE_ORDER: SignatureId[] = ["velvet-hour", "coral-reverie", "ivory-muse"];

export const HERO_IMAGE = heroBloom;

/* ---------------- Selection & pricing ---------------- */

export interface Selection {
  line: LineId;
  cardDesign: CardDesignId;
  flower: FlowerId;
  signature: SignatureId;
  packaging: PackagingId;
  withMessage: boolean;
  qrMemory: boolean;
}

export const DEFAULT_SELECTION: Selection = {
  line: "single",
  cardDesign: "rose-whisper",
  flower: "rose",
  signature: "velvet-hour",
  packaging: "round",
  withMessage: true,
  qrMemory: false,
};

export interface LineItem {
  label: string;
  detail: string;
  price: number;
}

export interface OrderSummary {
  productName: string;
  variantLabel: string;
  variantValue: string;
  packagingLabel: string | null;
  image: string;
  items: LineItem[];
  total: number;
}

export function productPrice(sel: Pick<Selection, "line" | "packaging">): number {
  if (sel.line === "card") return CARD_PRICE;
  return PACKAGING_PRICES[sel.line][sel.packaging];
}

export function computeOrder(sel: Selection): OrderSummary {
  const base = productPrice(sel);
  const items: LineItem[] = [];
  let productName: string;
  let variantLabel: string;
  let variantValue: string;
  let packagingLabel: string | null = null;
  let image: string;

  if (sel.line === "card") {
    const d = CARD_DESIGNS[sel.cardDesign];
    productName = LINES.card.name;
    variantLabel = "Mẫu thiệp";
    variantValue = d.name;
    image = d.image;
    items.push({ label: `${LINES.card.name} · ${d.name}`, detail: "Thiệp hoa thiết kế sẵn", price: base });
  } else if (sel.line === "single") {
    const f = FLOWERS[sel.flower];
    productName = LINES.single.name;
    variantLabel = "Loại hoa";
    variantValue = `${f.name} – ${f.vi}`;
    packagingLabel = PACKAGING[sel.packaging].label;
    image = f.images[sel.packaging];
    items.push({
      label: `${LINES.single.name} · ${f.name}`,
      detail: packagingLabel,
      price: base,
    });
  } else {
    const s = SIGNATURES[sel.signature];
    productName = LINES.signature.name;
    variantLabel = "Mẫu hoa";
    variantValue = s.name;
    packagingLabel = PACKAGING[sel.packaging].label;
    image = s.images[sel.packaging];
    items.push({
      label: `${LINES.signature.name} · ${s.name}`,
      detail: packagingLabel,
      price: base,
    });
  }

  if (sel.withMessage) {
    items.push({ label: "PERSONAL MESSAGE", detail: "Viết lời nhắn bằng bút trắng", price: 0 });
  }
  if (sel.qrMemory) {
    items.push({ label: "QR MEMORY", detail: "Mã QR gắn kèm sản phẩm", price: QR_MEMORY_PRICE });
  }

  const total = items.reduce((sum, i) => sum + i.price, 0);
  return { productName, variantLabel, variantValue, packagingLabel, image, items, total };
}

export interface CartItemInput {
  selection: Selection;
  quantity: number;
}

export function computeCartSubtotal(cartItems: CartItemInput[]): number {
  return cartItems.reduce((sum, item) => {
    const qty = Math.max(1, Math.floor(item.quantity));
    return sum + computeOrder(item.selection).total * qty;
  }, 0);
}

export function formatVND(n: number): string {
  if (n === 0) return "Miễn phí";
  return `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} VNĐ`;
}

export function isLineId(v: unknown): v is LineId {
  return v === "card" || v === "single" || v === "signature";
}
