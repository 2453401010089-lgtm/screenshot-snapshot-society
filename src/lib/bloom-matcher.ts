import {
  CARD_DESIGNS,
  CARD_ORDER,
  computeOrder,
  DEFAULT_SELECTION,
  FLOWER_ORDER,
  type CardDesignId,
  type FlowerId,
  type LineId,
  type PackagingId,
  type Selection,
  type SignatureId,
} from "./catalog";

/** BLOOM MATCHER: a deterministic gift finder over the real catalog. No AI calls. */

export type Occasion = "love" | "birthday" | "gratitude" | "apology" | "self" | "other";
export type BloomStyle = "sweet" | "elegant" | "bold" | "gentle";

export const OCCASIONS: readonly { id: Occasion; label: string }[] = [
  { id: "love", label: "Tình yêu / kỷ niệm" },
  { id: "birthday", label: "Sinh nhật" },
  { id: "gratitude", label: "Tri ân" },
  { id: "apology", label: "Xin lỗi" },
  { id: "self", label: "Tự thưởng cho bản thân" },
  { id: "other", label: "Khác" },
];

export const STYLES: readonly { id: BloomStyle; label: string }[] = [
  { id: "sweet", label: "Ngọt ngào" },
  { id: "elegant", label: "Thanh lịch" },
  { id: "bold", label: "Nổi bật" },
  { id: "gentle", label: "Nhẹ nhàng" },
];

export interface MatcherProduct {
  key: string;
  line: LineId;
  packaging: PackagingId | null;
  lineName: string;
  name: string;
  packagingLabel: string | null;
  image: string;
  price: number;
  styles: readonly BloomStyle[];
  occasions: readonly Occasion[];
  /** Bloom Card, túi mica có quai and Signature hộp mica chữ nhật are suggested first. */
  preferred: boolean;
}

type Tags = readonly [styles: readonly BloomStyle[], occasions: readonly Occasion[]];

const CARD_TAGS: Record<CardDesignId, Tags> = {
  "rose-whisper": [["bold"], ["birthday"]],
  "velvet-letter": [["sweet"], ["love", "birthday", "self"]],
  "meadow-note": [["bold"], ["birthday"]],
  "coral-sun": [["gentle"], ["apology", "gratitude", "self"]],
  "card-05": [["gentle", "elegant"], ["gratitude"]],
  "card-06": [["sweet"], ["gratitude", "birthday"]],
  "card-07": [["sweet"], ["birthday", "love"]],
  "card-08": [["bold", "elegant"], ["birthday"]],
  "card-09": [["gentle"], ["apology", "self"]],
  "card-10": [["elegant"], ["gratitude", "apology"]],
  "card-11": [["elegant", "bold"], ["gratitude"]],
  "card-12": [["gentle"], ["self", "apology"]],
  "card-13": [["sweet", "gentle"], ["self", "love"]],
  "card-14": [["bold"], ["birthday"]],
  "card-15": [["sweet"], ["birthday", "love", "self"]],
};

const SINGLE_BAG_TAGS: Record<FlowerId, Tags> = {
  lily: [["gentle", "elegant"], ["gratitude", "apology"]],
  rose: [["sweet"], ["love"]],
  tulip: [["gentle"], ["self", "apology"]],
  sunflower: [["bold"], ["birthday", "gratitude"]],
  hydrangea: [["elegant"], ["gratitude"]],
};

const SIGNATURE_TAGS: readonly (readonly [SignatureId, PackagingId, ...Tags])[] = [
  ["velvet-hour", "bag", ["bold"], ["love"]],
  ["coral-reverie", "bag", ["sweet"], ["birthday", "gratitude"]],
  ["ivory-muse", "bag", ["sweet"], ["love", "birthday", "self"]],
  ["garden-light", "bag", ["gentle", "elegant"], ["apology", "gratitude"]],
  ["blue-reverie", "bag", ["bold", "elegant"], ["birthday"]],
  ["velvet-hour", "round", ["sweet"], ["love", "self"]],
  ["coral-reverie", "round", ["gentle"], ["apology"]],
  ["ivory-muse", "round", ["elegant"], ["gratitude", "birthday"]],
  ["garden-light", "round", ["bold"], ["love"]],
  ["blue-reverie", "round", ["sweet"], ["birthday", "self"]],
  ["velvet-hour", "rect", ["sweet"], ["birthday"]],
  ["coral-reverie", "rect", ["bold"], ["love"]],
  ["ivory-muse", "rect", ["elegant"], ["gratitude", "love"]],
  ["garden-light", "rect", ["bold", "sweet"], ["love", "birthday"]],
  ["blue-reverie", "rect", ["elegant", "bold"], ["gratitude"]],
];

function build(key: string, selection: Selection, tags: Tags, preferred: boolean): MatcherProduct {
  const order = computeOrder({ ...selection, withMessage: false, qrMemory: false });
  return {
    key,
    line: selection.line,
    packaging: selection.line === "card" ? null : selection.packaging,
    lineName: order.productName,
    name: order.variantValue,
    packagingLabel: order.packagingLabel,
    image: order.image,
    price: order.total,
    styles: tags[0],
    occasions: tags[1],
    preferred,
  };
}

/** Never includes SINGLE BLOOM in hộp mica tròn or hộp mica chữ nhật. */
export const MATCHER_POOL: readonly MatcherProduct[] = [
  ...CARD_ORDER.filter((id) => CARD_DESIGNS[id]).map((id) =>
    build(`card:${id}`, { ...DEFAULT_SELECTION, line: "card", cardDesign: id }, CARD_TAGS[id], true),
  ),
  ...FLOWER_ORDER.map((id) =>
    build(
      `single:${id}:bag`,
      { ...DEFAULT_SELECTION, line: "single", flower: id, packaging: "bag" },
      SINGLE_BAG_TAGS[id],
      true,
    ),
  ),
  ...SIGNATURE_TAGS.map(([id, packaging, styles, occasions]) =>
    build(
      `signature:${id}:${packaging}`,
      { ...DEFAULT_SELECTION, line: "signature", signature: id, packaging },
      [styles, occasions],
      packaging !== "round",
    ),
  ),
];

/** Budget steps are the real price points of the suggested products. */
export const BUDGETS: readonly number[] = Array.from(new Set(MATCHER_POOL.map((p) => p.price))).sort(
  (a, b) => a - b,
);

export interface MatcherAnswers {
  occasion: Occasion;
  style: BloomStyle;
  budget: number;
}

export interface MatcherResult {
  items: MatcherProduct[];
  /** False when nothing fits the chosen style and the closest fits for the occasion are shown. */
  exact: boolean;
}

export function matchBlooms({ occasion, style, budget }: MatcherAnswers): MatcherResult {
  const affordable = MATCHER_POOL.filter((p) => p.price <= budget);
  const forOccasion =
    occasion === "other" ? affordable : affordable.filter((p) => p.occasions.includes(occasion));
  const forStyle = forOccasion.filter((p) => p.styles.includes(style));
  const exact = forStyle.length > 0;
  const ranked = [...(exact ? forStyle : forOccasion)].sort(
    (a, b) => Number(b.preferred) - Number(a.preferred) || b.price - a.price,
  );

  // Prefer three different forms (thiệp, túi, hộp) before repeating one.
  const group = (p: MatcherProduct) => `${p.line}:${p.packaging ?? ""}`;
  const items: MatcherProduct[] = [];
  for (const p of ranked) {
    if (items.length === 3) break;
    if (!items.some((chosen) => group(chosen) === group(p))) items.push(p);
  }
  for (const p of ranked) {
    if (items.length === 3) break;
    if (!items.includes(p)) items.push(p);
  }
  return { items, exact };
}
