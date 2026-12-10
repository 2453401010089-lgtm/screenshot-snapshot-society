import {
  CARD_DESIGNS,
  CARD_ORDER,
  FLOWERS,
  PACKAGING,
  PACKAGING_ORDER,
  SIGNATURES,
  getSignatureDesign,
  type CardDesignId,
  type FlowerId,
  type LineId,
  type PackagingId,
  type Selection,
  type SignatureId,
} from "./catalog";

/** One exhibited piece of THE FLORAL ARCHIVE: a real catalog product, never a copy of its data. */
export interface Artwork {
  id: string;
  room: LineId;
  name: string;
  /** Packaging label for SINGLE and SIGNATURE pieces. */
  detail: string | null;
  image: string;
  message: string;
  /** Width / height of the photo, so its place is reserved before it loads. */
  ratio: number;
  /** What the shop must have selected when the visitor takes this piece home. */
  pick: Partial<Selection>;
}

export const ROOMS: Record<LineId, { no: string; anchor: string; name: string; theme: string; intro: string }> = {
  card: {
    no: "01",
    anchor: "bloom-card",
    name: "BLOOM CARD",
    theme: "THE ART OF SENTIMENTS",
    intro: "Mười lăm tấm thiệp hoa, mỗi tấm là một lời nhắn được đóng khung và treo lên như một bức tranh.",
  },
  single: {
    no: "02",
    anchor: "single-bloom",
    name: "SINGLE BLOOM",
    theme: "THE BOTANICAL COLLECTION",
    intro: "Năm loài hoa, mỗi loài hiện diện trong ba dáng bao bì mica trong suốt giữa ánh sáng nhà kính.",
  },
  signature: {
    no: "03",
    anchor: "signature-bloom",
    name: "SIGNATURE BLOOM",
    theme: "THE GRAND FLORAL SALON",
    intro: "Mười lăm bản phối mang dấu ấn riêng của MADE TO BLOOM, đặt trên bục như những tác phẩm điêu khắc.",
  },
};

/** The order the five flowers are shown in ROOM 02. */
export const BOTANICAL_ORDER: FlowerId[] = ["rose", "tulip", "lily", "sunflower", "hydrangea"];

const CARD_RATIOS: Record<CardDesignId, number> = {
  "rose-whisper": 1, "velvet-letter": 0.8, "meadow-note": 0.8, "coral-sun": 0.8, "card-05": 0.83,
  "card-06": 0.8, "card-07": 1, "card-08": 1, "card-09": 1.19, "card-10": 1.04,
  "card-11": 1, "card-12": 0.84, "card-13": 1, "card-14": 1, "card-15": 0.8,
};

const SINGLE_MESSAGES: Record<FlowerId, Record<PackagingId, string>> = {
  rose: {
    bag: "Một lời thương ấm như nắng cuối thu.",
    round: "Yêu rực rỡ, và không cần giấu đi.",
    rect: "Dịu dàng nhất là khi được trân trọng.",
  },
  tulip: {
    bag: "Mỗi sắc màu là một lời chúc cho khởi đầu mới.",
    round: "Một khởi đầu nhỏ, được nâng niu thật khẽ.",
    rect: "Hồng như má ai trong ngày đầu gặp gỡ.",
  },
  lily: {
    bag: "Trầm lặng, nhưng chưa bao giờ nhạt.",
    round: "Chúc bạn bình an, trong từng ngày rất thường.",
    rect: "Sự thuần khiết nở rộ, không cần lời giải thích.",
  },
  sunflower: {
    bag: "Hướng về phía có nắng, và có bạn.",
    round: "Giữ lại một góc nắng cho những ngày nhiều mây.",
    rect: "Lạc quan là món quà dễ lan tỏa nhất.",
  },
  hydrangea: {
    bag: "Cảm ơn, vì đã lắng nghe.",
    round: "Biết ơn những điều lặng lẽ ở bên.",
    rect: "Một lời cảm ơn, nói bằng cả trái tim.",
  },
};
const SINGLE_WIDE: Partial<Record<`${FlowerId}:${PackagingId}`, number>> = { "lily:rect": 0.867, "rose:rect": 0.867 };

const SIGNATURE_MESSAGES: Record<SignatureId, Record<PackagingId, string>> = {
  "velvet-hour": {
    bag: "Yêu là dám nói thật to.",
    round: "Nhẹ như mây, mà đầy như nỗi nhớ.",
    rect: "Mùa xuân ở lại, trong ánh mắt người nhận.",
  },
  "coral-reverie": {
    bag: "Ngọt ngào vừa đủ để nhớ rất lâu.",
    round: "Có những điều chỉ cần nói thật khẽ.",
    rect: "Lá thư đỏ thắm cho điều chưa kịp nói.",
  },
  "ivory-muse": {
    bag: "Một khu vườn nhỏ dành cho người đặc biệt.",
    round: "Ấm áp như một cái ôm lúc cuối ngày.",
    rect: "Trân trọng, theo cách sâu lắng nhất.",
  },
  "garden-light": {
    bag: "Bình yên như một sớm mai đầy gió.",
    round: "Trọn một trái tim, không giữ lại điều gì.",
    rect: "Khi niềm vui cần được nở thật rộ.",
  },
  "blue-reverie": {
    bag: "Gửi bạn một giấc mơ màu trời.",
    round: "Một bài thơ viết bằng sắc hồng.",
    rect: "Một khoảng trời riêng để trao cho nhau.",
  },
};
const SIGNATURE_WIDE: Partial<Record<`${SignatureId}:${PackagingId}`, number>> = {
  "velvet-hour:rect": 1, "garden-light:rect": 1, "blue-reverie:rect": 1, "garden-light:bag": 0.8,
};

/** ROOM 03 staging: one centrepiece, seven pieces around it, seven in the alcoves behind. */
export type SalonRole = "centre" | "arc" | "niche";
const SALON: [SalonRole, SignatureId, PackagingId][] = [
  ["centre", "garden-light", "round"],
  ["arc", "coral-reverie", "rect"],
  ["arc", "ivory-muse", "rect"],
  ["arc", "velvet-hour", "rect"],
  ["arc", "velvet-hour", "round"],
  ["arc", "garden-light", "rect"],
  ["arc", "ivory-muse", "round"],
  ["arc", "blue-reverie", "rect"],
  ["niche", "velvet-hour", "bag"],
  ["niche", "coral-reverie", "bag"],
  ["niche", "coral-reverie", "round"],
  ["niche", "ivory-muse", "bag"],
  ["niche", "blue-reverie", "round"],
  ["niche", "garden-light", "bag"],
  ["niche", "blue-reverie", "bag"],
];

export const CARD_ARTWORKS: Artwork[] = CARD_ORDER.map((id) => ({
  id: `card:${id}`,
  room: "card",
  name: CARD_DESIGNS[id].name,
  detail: null,
  image: CARD_DESIGNS[id].image,
  message: CARD_DESIGNS[id].mood,
  ratio: CARD_RATIOS[id],
  pick: { line: "card", cardDesign: id },
}));

export const BOTANICAL_GROUPS: { flower: FlowerId; name: string; vi: string; meaning: string; artworks: Artwork[] }[] =
  BOTANICAL_ORDER.map((flower) => ({
    flower,
    name: FLOWERS[flower].name,
    vi: FLOWERS[flower].vi,
    meaning: FLOWERS[flower].meaning,
    artworks: PACKAGING_ORDER.map((packaging) => ({
      id: `single:${flower}:${packaging}`,
      room: "single" as const,
      name: FLOWERS[flower].name,
      detail: PACKAGING[packaging].label,
      image: FLOWERS[flower].images[packaging],
      message: SINGLE_MESSAGES[flower][packaging],
      ratio: SINGLE_WIDE[`${flower}:${packaging}`] ?? 0.75,
      pick: { line: "single" as const, flower, packaging },
    })),
  }));

export const SALON_ARTWORKS: (Artwork & { role: SalonRole })[] = SALON.map(([role, signature, packaging]) => ({
  role,
  id: `signature:${signature}:${packaging}`,
  room: "signature",
  name: getSignatureDesign(signature, packaging).name,
  detail: PACKAGING[packaging].label,
  image: SIGNATURES[signature].images[packaging],
  message: SIGNATURE_MESSAGES[signature][packaging],
  ratio: SIGNATURE_WIDE[`${signature}:${packaging}`] ?? 0.75,
  pick: { line: "signature", signature, packaging },
}));

/** All 45 pieces in the order a visitor walks past them; the detail window steps through this list. */
export const ARTWORKS: Artwork[] = [
  ...CARD_ARTWORKS,
  ...BOTANICAL_GROUPS.flatMap((g) => g.artworks),
  ...SALON_ARTWORKS,
];
