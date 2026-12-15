import {
  CARD_DESIGNS,
  CARD_ORDER,
  FLOWERS,
  PACKAGING,
  SIGNATURES,
  SIGNATURE_ORDER,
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

export const ROOMS: Record<
  LineId,
  { no: string; anchor: string; name: string; theme: string; intro: string }
> = {
  card: {
    no: "01",
    anchor: "bloom-card",
    name: "BLOOM CARD",
    theme: "THE ART OF SENTIMENTS",
    intro:
      "Mười lăm tấm thiệp hoa, mỗi tấm là một lời nhắn được đóng khung và treo lên như một bức tranh.",
  },
  single: {
    no: "02",
    anchor: "single-bloom",
    name: "SINGLE BLOOM",
    theme: "THE BOTANICAL EDITORIAL",
    intro:
      "Năm loài hoa trong ba dáng bao bì mica, sắp đặt giữa những tầng hoa như một bộ ảnh nghệ thuật.",
  },
  signature: {
    no: "03",
    anchor: "signature-bloom",
    name: "SIGNATURE BLOOM",
    theme: "THE FLORAL CAMPAIGN",
    intro:
      "Mười lăm bản phối mang dấu ấn riêng của MADE TO BLOOM, lần lượt bước ra trong năm khung hình.",
  },
};

/** The order the five flowers are shown inside each ROOM 02 display. */
export const BOTANICAL_ORDER: FlowerId[] = ["rose", "tulip", "lily", "sunflower", "hydrangea"];

const CARD_RATIOS: Record<CardDesignId, number> = {
  "rose-whisper": 1,
  "velvet-letter": 0.8,
  "meadow-note": 0.8,
  "coral-sun": 0.8,
  "card-05": 0.83,
  "card-06": 0.8,
  "card-07": 1,
  "card-08": 1,
  "card-09": 1.19,
  "card-10": 1.04,
  "card-11": 1,
  "card-12": 0.84,
  "card-13": 1,
  "card-14": 1,
  "card-15": 0.8,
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
const SINGLE_WIDE: Partial<Record<`${FlowerId}:${PackagingId}`, number>> = {
  "lily:rect": 0.867,
  "rose:rect": 0.867,
};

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
  "velvet-hour:rect": 1,
  "garden-light:rect": 1,
  "blue-reverie:rect": 1,
  "garden-light:bag": 0.8,
};

/** ROOM 02 displays, in walking order: one packaging style per display, the five flowers inside it. */
const ZONES: [PackagingId, string, string][] = [
  [
    "bag",
    "MICA FLOWER BAG",
    "Năm loài hoa trong dáng túi có quai — nhẹ, trong, sẵn sàng để trao tay.",
  ],
  ["rect", "RECTANGULAR MICA BOX", "Một khu vườn nhỏ được giữ trọn sau lớp mica trong suốt."],
  ["round", "ROUND MICA BOX", "Hộp tròn ôm lấy đóa hoa, thắt nơ như một món quà đã gói sẵn."],
];

/** ROOM 03 campaign: five looks of three pieces; the first piece of each look is its lead. */
const LOOKS: [SignatureId, PackagingId][][] = [
  [
    ["garden-light", "round"],
    ["velvet-hour", "bag"],
    ["coral-reverie", "rect"],
  ],
  [
    ["ivory-muse", "rect"],
    ["garden-light", "rect"],
    ["velvet-hour", "round"],
  ],
  [
    ["ivory-muse", "round"],
    ["coral-reverie", "bag"],
    ["ivory-muse", "bag"],
  ],
  [
    ["blue-reverie", "rect"],
    ["blue-reverie", "bag"],
    ["garden-light", "bag"],
  ],
  [
    ["velvet-hour", "rect"],
    ["blue-reverie", "round"],
    ["coral-reverie", "round"],
  ],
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

function single(flower: FlowerId, packaging: PackagingId): Artwork {
  return {
    id: `single:${flower}:${packaging}`,
    room: "single",
    name: FLOWERS[flower].name,
    detail: PACKAGING[packaging].label,
    image: FLOWERS[flower].images[packaging],
    message: SINGLE_MESSAGES[flower][packaging],
    ratio: SINGLE_WIDE[`${flower}:${packaging}`] ?? 0.75,
    pick: { line: "single", flower, packaging },
  };
}

function signature(id: SignatureId, packaging: PackagingId): Artwork {
  return {
    id: `signature:${id}:${packaging}`,
    room: "signature",
    name: getSignatureDesign(id, packaging).name,
    detail: PACKAGING[packaging].label,
    image: SIGNATURES[id].images[packaging],
    message: SIGNATURE_MESSAGES[id][packaging],
    ratio: SIGNATURE_WIDE[`${id}:${packaging}`] ?? 0.75,
    pick: { line: "signature", signature: id, packaging },
  };
}

export const BOTANICAL_ZONES: {
  packaging: PackagingId;
  name: string;
  vi: string;
  note: string;
  artworks: Artwork[];
}[] = ZONES.map(([packaging, name, note]) => ({
  packaging,
  name,
  vi: PACKAGING[packaging].label,
  note,
  artworks: BOTANICAL_ORDER.map((flower) => single(flower, packaging)),
}));

export const CAMPAIGN_LOOKS: { lead: Artwork; support: Artwork[] }[] = LOOKS.map(
  ([lead, ...support]) => ({
    lead: signature(...lead!),
    support: support.map((piece) => signature(...piece)),
  }),
);

/** The five signature sets in catalogue order: each one a bag, a round box and a rectangular box. */
export const SIGNATURE_SETS: { lead: Artwork; support: Artwork[] }[] = SIGNATURE_ORDER.map(
  (id) => ({
    lead: signature(id, "bag"),
    support: [signature(id, "round"), signature(id, "rect")],
  }),
);

/** All 45 pieces in the order a visitor walks past them; the detail window steps through this list. */
export const ARTWORKS: Artwork[] = [
  ...CARD_ARTWORKS,
  ...BOTANICAL_ZONES.flatMap((z) => z.artworks),
  ...CAMPAIGN_LOOKS.flatMap((l) => [l.lead, ...l.support]),
];
