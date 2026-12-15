import heroBloom from "@/assets/hero-bloom.webp";
import card_01 from "@/assets/real-products/card-01.webp.asset.json";
import card_02 from "@/assets/real-products/card-02.webp.asset.json";
import card_03 from "@/assets/real-products/card-03.webp.asset.json";
import card_04 from "@/assets/real-products/card-04.webp.asset.json";
import card_05 from "@/assets/real-products/card-05.webp.asset.json";
import card_06 from "@/assets/real-products/card-06.webp.asset.json";
import card_07 from "@/assets/real-products/card-07.webp.asset.json";
import card_08 from "@/assets/real-products/card-08.webp.asset.json";
import card_09 from "@/assets/real-products/card-09.webp.asset.json";
import card_10 from "@/assets/real-products/card-10.webp.asset.json";
import card_11 from "@/assets/real-products/card-11.webp.asset.json";
import card_12 from "@/assets/real-products/card-12.webp.asset.json";
import card_13 from "@/assets/real-products/card-13.webp.asset.json";
import card_14 from "@/assets/real-products/card-14.webp.asset.json";
import card_15 from "@/assets/real-products/card-15.webp.asset.json";
import signature_bag_1 from "@/assets/real-products/signature-bag-1.webp.asset.json";
import signature_bag_2 from "@/assets/real-products/signature-bag-2.webp.asset.json";
import signature_bag_3 from "@/assets/real-products/signature-bag-3.webp.asset.json";
import signature_bag_4 from "@/assets/real-products/signature-bag-4.webp.asset.json";
import signature_bag_5 from "@/assets/real-products/signature-bag-5.webp.asset.json";
import signature_rect_1 from "@/assets/real-products/signature-rect-1.webp.asset.json";
import signature_rect_2 from "@/assets/real-products/signature-rect-2.webp.asset.json";
import signature_rect_3 from "@/assets/real-products/signature-rect-3.webp.asset.json";
import signature_rect_4 from "@/assets/real-products/signature-rect-4.webp.asset.json";
import signature_rect_5 from "@/assets/real-products/signature-rect-5.webp.asset.json";
import signature_round_1 from "@/assets/real-products/signature-round-1.webp.asset.json";
import signature_round_2 from "@/assets/real-products/signature-round-2.webp.asset.json";
import signature_round_3 from "@/assets/real-products/signature-round-3.webp.asset.json";
import signature_round_4 from "@/assets/real-products/signature-round-4.webp.asset.json";
import signature_round_5 from "@/assets/real-products/signature-round-5.webp.asset.json";
import single_hydrangea_bag from "@/assets/real-products/single-hydrangea-bag.webp.asset.json";
import single_hydrangea_rect from "@/assets/real-products/single-hydrangea-rect.webp.asset.json";
import single_hydrangea_round from "@/assets/real-products/single-hydrangea-round-marble.webp.asset.json";
import single_lily_bag from "@/assets/real-products/single-lily-bag.webp.asset.json";
import single_lily_rect from "@/assets/real-products/single-lily-rect.webp.asset.json";
import single_lily_round from "@/assets/real-products/single-lily-round.webp.asset.json";
import single_rose_bag from "@/assets/real-products/single-rose-bag.webp.asset.json";
import single_rose_rect from "@/assets/real-products/single-rose-rect.webp.asset.json";
import single_rose_round from "@/assets/real-products/single-rose-round.webp.asset.json";
import single_sunflower_bag from "@/assets/real-products/single-sunflower-bag.webp.asset.json";
import single_sunflower_rect from "@/assets/real-products/single-sunflower-rect.webp.asset.json";
import single_sunflower_round from "@/assets/real-products/single-sunflower-round.webp.asset.json";
import single_tulip_bag from "@/assets/real-products/single-tulip-bag.webp.asset.json";
import single_tulip_rect from "@/assets/real-products/single-tulip-rect.webp.asset.json";
import single_tulip_round from "@/assets/real-products/single-tulip-round.webp.asset.json";

const collectionCard = card_02.url;
const collectionSingle = single_rose_round.url;
const collectionSignature = signature_bag_3.url;

export type LineId = "card" | "single" | "signature";
export type PackagingId = "bag" | "round" | "rect";
export type FlowerId = "lily" | "rose" | "tulip" | "sunflower" | "hydrangea";
export const CARD_ORDER = ["rose-whisper", "velvet-letter", "meadow-note", "coral-sun", "card-05", "card-06", "card-07", "card-08", "card-09", "card-10", "card-11", "card-12", "card-13", "card-14", "card-15"] as const;
export type CardDesignId = (typeof CARD_ORDER)[number];
export const SIGNATURE_ORDER = ["velvet-hour", "coral-reverie", "ivory-muse", "garden-light", "blue-reverie"] as const;
export type SignatureId = (typeof SIGNATURE_ORDER)[number];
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
  "rose-whisper": { name: "GARDEN LETTER", mood: "Sắc hoa rực rỡ, dành cho một lời chúc đầy niềm vui.", image: card_01.url },
  "velvet-letter": { name: "BLUSH NOTE", mood: "Một lời nhắn dịu dàng trong sắc hồng mềm mại.", image: card_02.url },
  "meadow-note": { name: "WILD JOY", mood: "Những sắc hoa tươi vui như một cuộc hẹn mùa xuân.", image: card_03.url },
  "coral-sun": { name: "SKY WHISPER", mood: "Trắng và xanh nhẹ nhàng, gửi một chút bình yên.", image: card_04.url },
  "card-05": { name: "BLUE SONNET", mood: "Một bản hòa sắc xanh trong trẻo cho người bạn trân quý.", image: card_05.url },
  "card-06": { name: "PEACH LETTER", mood: "Hồng đào ấm áp, gửi đi lời quan tâm chân thành.", image: card_06.url },
  "card-07": { name: "SWEET CONFETTI", mood: "Sắc hồng nhiều cung bậc cho một ngày đáng nhớ.", image: card_07.url },
  "card-08": { name: "MIDNIGHT BLUE", mood: "Sắc xanh trên nền thiệp đen, sâu lắng và nổi bật.", image: card_08.url },
  "card-09": { name: "GREEN SERENADE", mood: "Trắng và xanh dịu mát, như một khoảng vườn yên tĩnh.", image: card_09.url },
  "card-10": { name: "IVORY NIGHT", mood: "Sắc trắng nổi bật trên nền đen, tinh tế và khác biệt.", image: card_10.url },
  "card-11": { name: "AUTUMN LETTER", mood: "Sắc hoa ấm trên nền giấy nâu, gợi một lời nhắn thân tình.", image: card_11.url },
  "card-12": { name: "SPRING NOTE", mood: "Một chút hồng, trắng và xanh cho cảm xúc nhẹ nhàng.", image: card_12.url },
  "card-13": { name: "LILAC DREAM", mood: "Sắc tím và hồng mềm mại, dành cho lời yêu thương.", image: card_13.url },
  "card-14": { name: "SUNLIT LETTER", mood: "Vàng và hồng rạng rỡ, gửi một ngày nhiều nắng.", image: card_14.url },
  "card-15": { name: "PASTEL POETRY", mood: "Những sắc hoa dịu ngọt, lưu lại một kỷ niệm đẹp.", image: card_15.url },
};

export const FLOWERS: Record<
  FlowerId,
  { name: string; vi: string; meaning: string; images: Record<PackagingId, string> }
> = {
  lily: {
    name: "LILY",
    vi: "Hoa ly",
    meaning: "Sự thuần khiết và lời chúc bình an.",
    images: { bag: single_lily_bag.url, round: single_lily_round.url, rect: single_lily_rect.url },
  },
  rose: {
    name: "ROSE",
    vi: "Hoa hồng",
    meaning: "Tình yêu sâu đậm và sự trân trọng.",
    images: { bag: single_rose_bag.url, round: single_rose_round.url, rect: single_rose_rect.url },
  },
  tulip: {
    name: "TULIP",
    vi: "Hoa tulip",
    meaning: "Một khởi đầu mới đầy dịu dàng.",
    images: { bag: single_tulip_bag.url, round: single_tulip_round.url, rect: single_tulip_rect.url },
  },
  sunflower: {
    name: "SUNFLOWER",
    vi: "Hoa hướng dương",
    meaning: "Niềm tin, sự lạc quan và ấm áp.",
    images: { bag: single_sunflower_bag.url, round: single_sunflower_round.url, rect: single_sunflower_rect.url },
  },
  hydrangea: {
    name: "HYDRANGEA",
    vi: "Hoa cẩm tú cầu",
    meaning: "Lời cảm ơn chân thành từ trái tim.",
    images: { bag: single_hydrangea_bag.url, round: single_hydrangea_round.url, rect: single_hydrangea_rect.url },
  },
};
export const FLOWER_ORDER: FlowerId[] = ["lily", "rose", "tulip", "sunflower", "hydrangea"];

export interface SignatureDesign { name: string; notes: string; mood: string; }
export const SIGNATURES: Record<SignatureId, SignatureDesign & {
  images: Record<PackagingId, string>;
  designs: Record<PackagingId, SignatureDesign>;
}> = {
  "velvet-hour": { name: "RUBY ROMANCE", notes: "Bản phối hoa thiết kế sẵn số 01.", mood: "Gửi trọn một cảm xúc theo cách của riêng bạn.",
    images: { bag: signature_bag_1.url, round: signature_round_1.url, rect: signature_rect_1.url },
    designs: {
      bag: { name: "RUBY ROMANCE", notes: "Mẫu phối sẵn cùng túi mica có quai.", mood: "Một món quà để lưu giữ những lời yêu thương." },
      round: { name: "ROSE CLOUD", notes: "Mẫu phối sẵn cùng hộp mica tròn.", mood: "Một món quà để lưu giữ những lời yêu thương." },
      rect: { name: "SPRING MUSE", notes: "Mẫu phối sẵn cùng hộp mica chữ nhật.", mood: "Một món quà để lưu giữ những lời yêu thương." },
    },
  },
  "coral-reverie": { name: "PEACH HARMONY", notes: "Bản phối hoa thiết kế sẵn số 02.", mood: "Gửi trọn một cảm xúc theo cách của riêng bạn.",
    images: { bag: signature_bag_2.url, round: signature_round_2.url, rect: signature_rect_2.url },
    designs: {
      bag: { name: "PEACH HARMONY", notes: "Mẫu phối sẵn cùng túi mica có quai.", mood: "Một món quà để lưu giữ những lời yêu thương." },
      round: { name: "GREEN WHISPER", notes: "Mẫu phối sẵn cùng hộp mica tròn.", mood: "Một món quà để lưu giữ những lời yêu thương." },
      rect: { name: "RUBY LETTER", notes: "Mẫu phối sẵn cùng hộp mica chữ nhật.", mood: "Một món quà để lưu giữ những lời yêu thương." },
    },
  },
  "ivory-muse": { name: "BLUSH GARDEN", notes: "Bản phối hoa thiết kế sẵn số 03.", mood: "Gửi trọn một cảm xúc theo cách của riêng bạn.",
    images: { bag: signature_bag_3.url, round: signature_round_3.url, rect: signature_rect_3.url },
    designs: {
      bag: { name: "BLUSH GARDEN", notes: "Mẫu phối sẵn cùng túi mica có quai.", mood: "Một món quà để lưu giữ những lời yêu thương." },
      round: { name: "PEACH GLOW", notes: "Mẫu phối sẵn cùng hộp mica tròn.", mood: "Một món quà để lưu giữ những lời yêu thương." },
      rect: { name: "DUSTY POETRY", notes: "Mẫu phối sẵn cùng hộp mica chữ nhật.", mood: "Một món quà để lưu giữ những lời yêu thương." },
    },
  },
  "garden-light": { name: "IVORY MEADOW", notes: "Bản phối hoa thiết kế sẵn số 04.", mood: "Gửi trọn một cảm xúc theo cách của riêng bạn.",
    images: { bag: signature_bag_4.url, round: signature_round_4.url, rect: signature_rect_4.url },
    designs: {
      bag: { name: "IVORY MEADOW", notes: "Mẫu phối sẵn cùng túi mica có quai.", mood: "Một món quà để lưu giữ những lời yêu thương." },
      round: { name: "VELVET HEART", notes: "Mẫu phối sẵn cùng hộp mica tròn.", mood: "Một món quà để lưu giữ những lời yêu thương." },
      rect: { name: "ROSE RHAPSODY", notes: "Mẫu phối sẵn cùng hộp mica chữ nhật.", mood: "Một món quà để lưu giữ những lời yêu thương." },
    },
  },
  "blue-reverie": { name: "BLUE REVERIE", notes: "Bản phối hoa thiết kế sẵn số 05.", mood: "Gửi trọn một cảm xúc theo cách của riêng bạn.",
    images: { bag: signature_bag_5.url, round: signature_round_5.url, rect: signature_rect_5.url },
    designs: {
      bag: { name: "BLUE REVERIE", notes: "Mẫu phối sẵn cùng túi mica có quai.", mood: "Một món quà để lưu giữ những lời yêu thương." },
      round: { name: "PINK SONNET", notes: "Mẫu phối sẵn cùng hộp mica tròn.", mood: "Một món quà để lưu giữ những lời yêu thương." },
      rect: { name: "SKY GARDEN", notes: "Mẫu phối sẵn cùng hộp mica chữ nhật.", mood: "Một món quà để lưu giữ những lời yêu thương." },
    },
  },
};

export function getSignatureDesign(id: SignatureId, packaging: PackagingId): SignatureDesign {
  return SIGNATURES[id].designs[packaging];
}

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
    const s = { ...getSignatureDesign(sel.signature, sel.packaging), images: SIGNATURES[sel.signature].images };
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
    items.push({ label: "PERSONAL MESSAGE", detail: sel.line === "card" ? "Viết lên tấm thiệp Bloom Card" : "Viết lên hộp/túi hoặc thiệp riêng", price: 0 });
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
