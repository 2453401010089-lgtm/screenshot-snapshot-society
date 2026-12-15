import { searchPhotonAddresses } from "./address-search";
import { answerBloomQuestion } from "./bloom-chat";
import {
  BUDGETS,
  MATCHER_POOL,
  OCCASIONS,
  STYLES,
  type BloomStyle,
  type MatcherProduct,
  type Occasion,
} from "./bloom-matcher";
import { formatVND, type FlowerId, type LineId, type PackagingId, type Selection } from "./catalog";
import {
  STORE_ADDRESS,
  VERIFIED_STORE_COORDS,
  calculateShippingFee,
  formatDateVi,
  formatDistanceKm,
  getSuggestedDeliveryDate,
  haversineDistanceKm,
} from "./delivery";

/**
 * BLOOM ASSISTANT: the brain of the floating chat. Deterministic and free: it reads a sentence for
 * occasion, style, budget, form and flower, remembers what it just suggested, and answers only from
 * the real catalog and delivery rules. No AI calls.
 */

export const SHOP_PHONE = "0889618590";
export const SHOP_PHONE_LABEL = "0889 618 590";
export const SHOP_EMAIL = "madetobloom.official@gmail.com";
export const SHOP_FACEBOOK = "https://www.facebook.com/share/1CutNuTzNT/?mibextid=wwXIfr";

export interface Chip {
  label: string;
  /** a sentence sent to the assistant when the chip is pressed */
  ask?: string;
  /** a link opened by the chip (tel:, mailto:, https:) */
  href?: string;
}

export interface Memory {
  occasion?: Occasion;
  style?: BloomStyle;
  budget?: number;
  /** keys of the products last suggested, so "rẻ hơn" or "mẫu khác" know what to move away from */
  last?: string[];
  /** the next message is an address to measure */
  awaiting?: "address";
}

export interface QuoteCard {
  address: string;
  km: number;
  fee: number;
  earliest: string;
}

export interface Reply {
  text: string;
  products?: string[];
  chips?: Chip[];
  /** the component should measure this address and answer with a quote */
  quoteFor?: string;
  memory: Memory;
}

export interface PageContext {
  path: string;
  /** what the visitor has chosen so far on the shop, if anything */
  chosen?: { name: string; detail: string; total: number } | null;
}

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

const has = (q: string, re: RegExp) => re.test(q);

const OCCASION_LABEL = Object.fromEntries(OCCASIONS.map((o) => [o.id, o.label])) as Record<
  Occasion,
  string
>;
const STYLE_LABEL = Object.fromEntries(STYLES.map((s) => [s.id, s.label.toLowerCase()])) as Record<
  BloomStyle,
  string
>;

export function contactChips(): Chip[] {
  return [
    { label: `Gọi ${SHOP_PHONE_LABEL}`, href: `tel:${SHOP_PHONE}` },
    { label: "Nhắn Facebook", href: SHOP_FACEBOOK },
    { label: "Gửi email", href: `mailto:${SHOP_EMAIL}` },
  ];
}

/* ---------- reading a sentence ---------- */

export function parseBudget(raw: string): number | undefined {
  const q = norm(raw);
  let m = /\b(\d+(?:[.,]\d+)?)\s*(?:trieu|tr|cu)(\d)?\b(\s*ruoi)?/.exec(q);
  if (m) {
    const base = parseFloat(m[1]!.replace(",", "."));
    const extra = m[2] ? Number(m[2]) / 10 : m[3] ? 0.5 : 0;
    return Math.round((base + extra) * 1_000_000);
  }
  m = /\b(\d{2,4})\s*(?:k|nghin|ngan)\b/.exec(q);
  if (m) return Number(m[1]) * 1000;
  m = /\b(\d{3})[.,]000\b/.exec(q);
  if (m) return Number(m[1]) * 1000;
  m = /\b(\d{6,7})\b/.exec(q);
  if (m) return Number(m[1]);
  return undefined;
}

const OCCASION_WORDS: [Occasion, RegExp][] = [
  ["birthday", /\b(sinh nhat|sn|birthday)\b/],
  [
    "love",
    /\b(ky niem|ban gai|ban trai|nguoi yeu|vo|chong|tinh yeu|ta tinh|to tinh|valentine|crush|nguoi thuong)\b/,
  ],
  [
    "gratitude",
    /\b(tri an|biet on|cam on|me|ba|co giao|thay giao|thay co|sep|dong nghiep|cha|bo)\b/,
  ],
  ["apology", /\b(xin loi|lam hoa|hoi loi|nhan loi)\b/],
  ["self", /\b(tu thuong|cho minh|cho ban than|tang minh|tu tang)\b/],
];
const STYLE_WORDS: [BloomStyle, RegExp][] = [
  ["sweet", /\b(ngot ngao|de thuong|ngot|hong phan|kute|cute)\b/],
  ["elegant", /\b(thanh lich|sang trong|sang|tinh te|cao cap|tre trung)\b/],
  ["bold", /\b(noi bat|ruc ro|manh me|ca tinh|an tuong|dam)\b/],
  ["gentle", /\b(nhe nhang|diu dang|binh yen|nhe|dinh)\b/],
];
const FLOWERS: [FlowerId, RegExp][] = [
  ["lily", /\b(ly|lily|hoa ly)\b/],
  ["rose", /\b(hong|rose|hoa hong)\b/],
  ["tulip", /\b(tulip|uat kim huong)\b/],
  ["sunflower", /\b(huong duong|sunflower)\b/],
  ["hydrangea", /\b(cam tu cau|hydrangea)\b/],
];

interface Parsed {
  occasion?: Occasion;
  style?: BloomStyle;
  budget?: number;
  line?: LineId;
  flower?: FlowerId;
  packaging?: PackagingId;
}

function parse(q: string, raw: string): Parsed {
  const p: Parsed = {};
  for (const [id, re] of OCCASION_WORDS) if (has(q, re)) p.occasion = id;
  for (const [id, re] of STYLE_WORDS) if (has(q, re)) p.style = id;
  const budget = parseBudget(raw);
  if (budget) p.budget = budget;
  if (has(q, /\b(thiep|card|bloom card)\b/)) p.line = "card";
  else if (has(q, /\b(single|mot loai|mot bong|1 bong)\b/)) p.line = "single";
  else if (has(q, /\b(signature|phoi san|bo hoa)\b/)) p.line = "signature";
  for (const [id, re] of FLOWERS) if (has(q, re)) p.flower = id;
  if (p.flower && !p.line) p.line = "single";
  if (has(q, /\b(tui|quai xach)\b/)) p.packaging = "bag";
  else if (has(q, /\bhop tron\b|\btron\b/)) p.packaging = "round";
  else if (has(q, /\bchu nhat\b/)) p.packaging = "rect";
  return p;
}

/* ---------- products ---------- */

export const productByKey = (key: string): MatcherProduct | undefined =>
  MATCHER_POOL.find((p) => p.key === key);

/** The shop selection that matches a suggested product. */
export function selectionForKey(key: string): Partial<Selection> | null {
  const [line, a, b] = key.split(":");
  if (line === "card" && a) return { line: "card", cardDesign: a as Selection["cardDesign"] };
  if (line === "single" && a && b)
    return { line: "single", flower: a as FlowerId, packaging: b as PackagingId };
  if (line === "signature" && a && b)
    return {
      line: "signature",
      signature: a as Selection["signature"],
      packaging: b as PackagingId,
    };
  return null;
}

interface Filters extends Parsed {
  exclude?: string[];
}

function pickProducts(f: Filters): { items: MatcherProduct[]; relaxed: boolean } {
  const base = MATCHER_POOL.filter(
    (p) =>
      (!f.budget || p.price <= f.budget) &&
      (!f.line || p.line === f.line) &&
      (!f.packaging || p.packaging === f.packaging) &&
      (!f.flower || p.key.startsWith(`single:${f.flower}:`)) &&
      !f.exclude?.includes(p.key),
  );
  let pool = base;
  let relaxed = false;
  if (f.occasion && f.occasion !== "other") {
    const o = pool.filter((p) => p.occasions.includes(f.occasion!));
    if (o.length) pool = o;
    else relaxed = true;
  }
  if (f.style) {
    const s = pool.filter((p) => p.styles.includes(f.style!));
    if (s.length) pool = s;
    else relaxed = true;
  }
  const ranked = [...pool].sort(
    (a, b) => Number(b.preferred) - Number(a.preferred) || b.price - a.price,
  );
  const group = (p: MatcherProduct) => `${p.line}:${p.packaging ?? ""}`;
  const items: MatcherProduct[] = [];
  for (const p of ranked) {
    if (items.length === 3) break;
    if (!items.some((c) => group(c) === group(p))) items.push(p);
  }
  for (const p of ranked) {
    if (items.length === 3) break;
    if (!items.includes(p)) items.push(p);
  }
  return { items, relaxed };
}

const occasionChips = (): Chip[] => [
  { label: "Sinh nhật", ask: "Quà sinh nhật" },
  { label: "Người yêu", ask: "Quà cho người yêu" },
  { label: "Cảm ơn mẹ / cô", ask: "Quà cảm ơn mẹ" },
  { label: "Xin lỗi", ask: "Quà xin lỗi" },
  { label: "Tự thưởng", ask: "Quà tự thưởng cho mình" },
];

const followChips = (): Chip[] => [
  { label: "Rẻ hơn", ask: "Có mẫu rẻ hơn không" },
  { label: "Sang hơn", ask: "Mẫu sang hơn" },
  { label: "Mẫu khác", ask: "Cho mình mẫu khác" },
];

function describe(m: Memory): string {
  const parts: string[] = [];
  if (m.occasion) parts.push(OCCASION_LABEL[m.occasion].toLowerCase());
  if (m.style) parts.push(`phong cách ${STYLE_LABEL[m.style]}`);
  if (m.budget) parts.push(`trong ${formatVND(m.budget)}`);
  return parts.join(", ");
}

function recommend(mem: Memory, parsed: Parsed, exclude?: string[]): Reply {
  const merged: Memory = {
    ...mem,
    ...(parsed.occasion ? { occasion: parsed.occasion } : {}),
    ...(parsed.style ? { style: parsed.style } : {}),
    ...(parsed.budget ? { budget: parsed.budget } : {}),
  };
  const f: Filters = { ...merged };
  if (parsed.line) f.line = parsed.line;
  if (parsed.flower) f.flower = parsed.flower;
  if (parsed.packaging) f.packaging = parsed.packaging;
  if (exclude) f.exclude = exclude;
  let { items, relaxed } = pickProducts(f);
  if (!items.length && exclude) ({ items, relaxed } = pickProducts({ ...f, exclude: [] }));
  if (!items.length && f.budget) {
    const cheapest = Math.min(...MATCHER_POOL.map((p) => p.price));
    return {
      text: `Với ${formatVND(Math.round(f.budget / 1000) * 1000)} thì chưa có mẫu nào vừa, món rẻ nhất của MADE TO BLOOM là ${formatVND(cheapest)}. Bạn thử nâng ngân sách một chút nhé?`,
      chips: [
        {
          label: `Xem mẫu từ ${formatVND(cheapest)}`,
          ask: `Gợi ý quà ${Math.ceil(cheapest / 1000)}k`,
        },
      ],
      memory: { ...merged, last: [] },
    };
  }
  if (!items.length) {
    return {
      text: "Mình chưa tìm được mẫu khớp. Bạn cho mình biết dịp tặng hoặc ngân sách nhé?",
      chips: occasionChips(),
      memory: merged,
    };
  }
  const about = describe(merged);
  const text = relaxed
    ? `Chưa có mẫu khớp hoàn toàn${about ? ` (${about})` : ""}, đây là ${items.length} mẫu gần nhất:`
    : `Mình gợi ý ${items.length} mẫu${about ? ` cho ${about}` : ""}:`;
  return {
    text,
    products: items.map((i) => i.key),
    chips: followChips(),
    memory: { ...merged, last: items.map((i) => i.key) },
  };
}

/* ---------- the conversation ---------- */

const HELLO = /^(xin chao|chao|hello|hi|alo|hey)\b/;
const THANKS = /^(cam on|thanks|thank you|ok|oke|okay|da|vang)(?: ban| shop| nhe| a| ạ)?\b.{0,12}$/;

const looksLikeAddress = (q: string) =>
  has(q, /\b(duong|phuong|quan|huyen|hem|ngo|khu pho|chung cu|q\d{1,2}|p\d{1,2})\b/) ||
  has(q, /^\d+[a-z]?(\/\d+)*\s+\S+/);

export function todayDeliveryText(now: Date = new Date()): string {
  const s = getSuggestedDeliveryDate(now);
  if (!s.todayUnavailable && s.minTodayTime) {
    return `Hôm nay vẫn giao được, sớm nhất khoảng ${s.minTodayTime} (cần ít nhất 2 giờ chuẩn bị, giao đến 21:00). Giờ chính xác cửa hàng sẽ xác nhận lại với bạn.`;
  }
  return `Hôm nay đã quá giờ nhận đơn giao trong ngày (đặt cuối 19:00 để kịp giao trước 21:00). Mình gợi ý giao ${formatDateVi(s.dateStr)}, từ 08:00 nhé.`;
}

export function respond(input: string, mem: Memory, ctx: PageContext): Reply {
  const raw = input.trim().slice(0, 500);
  const q = norm(raw);
  const { awaiting: _awaiting, ...rest } = mem;
  void _awaiting;
  const keep: Memory = rest;

  if (mem.awaiting === "address" && q && !has(q, /\b(thoi|huy|khong)\b/)) {
    return { text: "Mình đang đo khoảng cách…", quoteFor: raw, memory: keep };
  }

  if (!q) return { text: "Bạn muốn hỏi điều gì nhỉ?", memory: keep };

  if (
    has(
      q,
      /\b(lien he|so dien thoai|sdt|hotline|facebook|fb|email|gmail|nhan vien|nguoi that|gap shop|tu van vien)\b/,
    )
  ) {
    return {
      text: `Bạn có thể liên hệ MADE TO BLOOM qua số ${SHOP_PHONE_LABEL}, email ${SHOP_EMAIL} hoặc nhắn trên Facebook. Tiệm ở ${STORE_ADDRESS}.`,
      chips: contactChips(),
      memory: keep,
    };
  }

  if (has(q, /\b(mo cua|dong cua|may gio mo|gio mo|gio lam viec)\b/)) {
    return {
      text: "Tiệm mở 8:00–21:00 mỗi ngày. Giao trong ngày cần đặt trước ít nhất 2 giờ, nên muốn nhận hoa hôm nay bạn nên chốt đơn trước 19:00.",
      chips: [{ label: "Giao hôm nay được không?", ask: "Giao hôm nay được không" }],
      memory: keep,
    };
  }

  if (
    has(q, /\b(hom nay|trong ngay|gap|ngay bay gio|lien)\b/) &&
    has(q, /\b(giao|nhan|duoc khong|kip)\b/)
  ) {
    return {
      text: todayDeliveryText(),
      chips: [{ label: "Tính phí ship", ask: "Tính phí ship" }],
      memory: keep,
    };
  }

  const asksShip = has(
    q,
    /\b(ship|phi giao|phi van chuyen|van chuyen|giao hang|giao toi|giao den|giao o|khoang cach)\b/,
  );
  if (asksShip && looksLikeAddress(q)) {
    const addr =
      raw.replace(/^.*?\b(giao (?:toi|den|o)|ship (?:toi|den)|toi|den)\b[:\s]*/i, "") || raw;
    return {
      text: "Mình đang đo khoảng cách…",
      quoteFor: addr.length > 6 ? addr : raw,
      memory: keep,
    };
  }
  if (asksShip || has(q, /\b(tinh phi|tinh ship)\b/)) {
    return {
      text: "Giao trong TP.HCM: từ tiệm đến bạn ≤ 3 km thì miễn phí, trên 3 km là 15.000đ. Bạn gõ địa chỉ nhận hoa (số nhà, đường, phường), mình tính phí và giờ giao sớm nhất giúp bạn ngay.",
      chips: [{ label: "Giao hôm nay được không?", ask: "Giao hôm nay được không" }],
      memory: { ...keep, awaiting: "address" },
    };
  }

  if (has(q, /\b(qr|quet ma|video|bai hat|memory)\b/)) {
    return {
      text: answerBloomQuestion(raw),
      chips: [{ label: "Lời nhắn viết thế nào?", ask: "Lời nhắn viết thế nào" }],
      memory: keep,
    };
  }
  if (has(q, /\b(loi nhan|viet len|but trang|thiep rieng)\b/)) {
    return {
      text: answerBloomQuestion(raw),
      chips: [{ label: "QR Memory là gì?", ask: "QR Memory là gì" }],
      memory: keep,
    };
  }
  if (has(q, /\b(bao hanh|doi hang|hoan tien|bao quan|cham soc)\b/)) {
    return {
      text: answerBloomQuestion(raw),
      ...(has(q, /\b(bao hanh|doi hang|hoan tien)\b/) ? { chips: contactChips() } : {}),
      memory: keep,
    };
  }

  if (HELLO.test(q) && q.length < 24) {
    return {
      text: "Chào bạn! Bạn đang tìm một món quà cho dịp nào, hay cần hỏi về giao hàng?",
      chips: occasionChips(),
      memory: keep,
    };
  }
  if (THANKS.test(q)) {
    return { text: "Rất vui được giúp bạn! Cần gì thêm cứ nhắn mình nhé.", memory: keep };
  }

  /* follow-ups about what was just suggested */
  const last = (mem.last ?? []).map(productByKey).filter((p): p is MatcherProduct => !!p);
  if (last.length && has(q, /\b(re hon|giam gia|it tien hon|mem hon)\b/)) {
    const budget = Math.min(...last.map((p) => p.price)) - 1;
    if (!MATCHER_POOL.some((p) => p.price <= budget)) {
      return {
        text: `Những mẫu vừa rồi đã ở mức giá thấp nhất của tiệm (từ ${formatVND(budget + 1).replace(" VNĐ", "đ")}). Bạn muốn mình gợi ý theo dịp tặng khác không?`,
        chips: occasionChips(),
        memory: keep,
      };
    }
    return recommend(
      keep,
      { budget },
      last.map((p) => p.key),
    );
  }
  if (last.length && has(q, /\b(sang hon|dat hon|cao cap hon|xin hon|nhieu tien hon)\b/)) {
    const top = Math.max(...last.map((p) => p.price));
    const next = BUDGETS.find((b) => b > top) ?? BUDGETS[BUDGETS.length - 1]!;
    return recommend(
      keep,
      { budget: next },
      last.map((p) => p.key),
    );
  }
  if (last.length && has(q, /\b(khac|nua|them)\b/) && !has(q, /\b(quà|qua)\b/)) {
    return recommend(
      keep,
      {},
      last.map((p) => p.key),
    );
  }

  /* gift finding */
  const parsed = parse(q, raw);
  const wantsGift = has(
    q,
    /\b(tu van|goi y|chon|tang|qua|nen mua|mua gi|hoa nao|loai nao|mau nao|de xuat)\b/,
  );
  const hasSignal = Object.keys(parsed).length > 0;
  if (wantsGift || hasSignal) {
    if (
      !parsed.occasion &&
      !parsed.budget &&
      !keep.occasion &&
      !keep.budget &&
      !parsed.line &&
      !parsed.flower &&
      !parsed.packaging &&
      !parsed.style
    ) {
      return {
        text: "Bạn tặng hoa nhân dịp nào để mình chọn đúng cảm xúc nhé?",
        chips: occasionChips(),
        memory: keep,
      };
    }
    return recommend(keep, parsed);
  }

  /* plain questions about prices and lines keep the grounded answers */
  const grounded = answerBloomQuestion(raw);
  const isFallback = grounded.startsWith("Mình là trợ lý tự động");
  if (isFallback) {
    return {
      text: "Mình chưa có câu trả lời chắc chắn cho câu này. Bạn có thể hỏi mình về mẫu hoa, giá, giao hàng, lời nhắn, QR Memory, hoặc liên hệ trực tiếp với tiệm:",
      chips: [...contactChips(), { label: "Tư vấn chọn hoa", ask: "Tư vấn chọn hoa" }],
      memory: keep,
    };
  }
  return { text: grounded, memory: keep };
}

/** Opening line and starter chips for the page the visitor is on. */
export function greeting(ctx: PageContext): { text: string; chips: Chip[] } {
  const p = ctx.path;
  if (p.startsWith("/shop")) {
    const c = ctx.chosen;
    return {
      text: c
        ? `Chào bạn! Bạn đang chọn ${c.name} · ${c.detail} (${formatVND(c.total)}). Mình có thể tính phí ship, kiểm tra giờ giao hoặc gợi ý thêm.`
        : "Chào bạn! Mình giúp bạn chọn mẫu, tính phí ship và giờ giao trước khi đặt hàng nhé.",
      chips: [
        { label: "Tính phí ship", ask: "Tính phí ship" },
        { label: "Giao hôm nay được không?", ask: "Giao hôm nay được không" },
        { label: "Lời nhắn viết thế nào?", ask: "Lời nhắn viết thế nào" },
        { label: "QR Memory là gì?", ask: "QR Memory là gì" },
      ],
    };
  }
  if (p.startsWith("/collection")) {
    return {
      text: "Chào bạn! Đang ngắm Collection phải không? Cho mình biết dịp tặng hoặc ngân sách, mình chỉ ngay mẫu hợp nhất.",
      chips: [
        { label: "Quà dưới 500k", ask: "Gợi ý quà dưới 500k" },
        { label: "Sinh nhật", ask: "Quà sinh nhật" },
        { label: "Cảm ơn mẹ / cô", ask: "Quà cảm ơn mẹ" },
        { label: "Signature có gì?", ask: "Signature có gì" },
      ],
    };
  }
  return {
    text: "Chào bạn! Mình là Bloom, trợ lý của MADE TO BLOOM. Bạn đang tìm quà cho dịp nào, hay cần hỏi về giao hàng?",
    chips: [
      { label: "Tư vấn chọn hoa", ask: "Tư vấn chọn hoa" },
      { label: "Phí ship", ask: "Tính phí ship" },
      { label: "Giao hôm nay được không?", ask: "Giao hôm nay được không" },
      { label: "Bảo quản hoa", ask: "Cách bảo quản hoa" },
    ],
  };
}

/* ---------- measuring an address ---------- */

export type QuoteResult =
  { ok: true; card: QuoteCard } | { ok: false; reason: "unavailable" | "none" | "outside" };

export async function shippingQuote(address: string, signal?: AbortSignal): Promise<QuoteResult> {
  if (!VERIFIED_STORE_COORDS) return { ok: false, reason: "unavailable" };
  let found;
  try {
    found = await searchPhotonAddresses(address, signal);
  } catch {
    return { ok: false, reason: "unavailable" };
  }
  if (!found.length) return { ok: false, reason: "none" };
  const hit = found.find((f) => f.inSupportedArea);
  if (!hit) return { ok: false, reason: "outside" };
  const km = haversineDistanceKm(VERIFIED_STORE_COORDS, { lat: hit.lat, lng: hit.lng });
  const s = getSuggestedDeliveryDate();
  const earliest =
    !s.todayUnavailable && s.minTodayTime
      ? `Hôm nay, từ khoảng ${s.minTodayTime}`
      : `${formatDateVi(s.dateStr)}, từ 08:00`;
  return {
    ok: true,
    card: { address: hit.fullAddress, km, fee: calculateShippingFee(km), earliest },
  };
}

export const quoteText = (c: QuoteCard) =>
  `${c.fee === 0 ? "Miễn phí giao hoa" : `Phí giao hoa ${formatVND(c.fee).replace(" VNĐ", "đ")}`} (cách tiệm khoảng ${formatDistanceKm(c.km)}, tính đường chim bay). Giờ giao cửa hàng sẽ xác nhận lại với bạn.`;
