import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ArrowUp, Facebook, MapPin, Minus, Phone } from "lucide-react";

import {
  SHOP_FACEBOOK,
  SHOP_PHONE,
  greeting,
  productByKey,
  quoteText,
  respond,
  selectionForKey,
  shippingQuote,
  type Chip,
  type Memory,
  type PageContext,
  type QuoteCard,
} from "@/lib/bloom-assistant";
import { computeOrder, formatVND } from "@/lib/catalog";
import { useOrder } from "@/lib/order-store";

interface Msg {
  id: number;
  role: "user" | "assistant";
  text: string;
  products?: string[];
  quote?: QuoteCard;
  chips?: Chip[];
}

const STORE_KEY = "mtb-chat-v2";
const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

/** A small bloom that opens when you point at it. */
function BloomMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <g className="chat-bloom-petals">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <ellipse
            key={deg}
            cx="24"
            cy="12.5"
            rx="5.6"
            ry="10.5"
            transform={`rotate(${deg} 24 24)`}
            className="chat-bloom-petal"
          />
        ))}
      </g>
      <circle cx="24" cy="24" r="5.2" className="chat-bloom-heart" />
    </svg>
  );
}

export function BloomChat() {
  const location = useLocation();
  const navigate = useNavigate();
  const { selection, updateSelection } = useOrder();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [burst, setBurst] = useState(0);
  const [nudge, setNudge] = useState(false);
  const mem = useRef<Memory>({});
  const nextId = useRef(1);
  const end = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const busy = useRef(false);
  const loaded = useRef(false);

  const ctx: PageContext = useMemo(() => {
    const onShop = location.pathname.startsWith("/shop");
    const o = onShop ? computeOrder(selection) : null;
    return {
      path: location.pathname,
      chosen: o ? { name: o.productName, detail: o.variantValue, total: o.total } : null,
    };
  }, [location.pathname, selection]);

  // earlier messages of this visit come back after a reload
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { msgs?: Msg[]; mem?: Memory };
        if (Array.isArray(saved.msgs)) {
          setMsgs(saved.msgs);
          nextId.current = saved.msgs.reduce((m, x) => Math.max(m, x.id), 0) + 1;
        }
        if (saved.mem) mem.current = saved.mem;
      }
    } catch {
      /* storage can be unavailable; the chat works without it */
    }
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try {
      sessionStorage.setItem(
        STORE_KEY,
        JSON.stringify({ msgs: msgs.slice(-40), mem: mem.current }),
      );
    } catch {
      /* ignore */
    }
  }, [msgs]);

  // opening line for the page the visitor is on, the first time the chat opens
  useEffect(() => {
    if (open && loaded.current && msgs.length === 0) {
      const g = greeting(ctx);
      setMsgs([{ id: nextId.current++, role: "assistant", text: g.text, chips: g.chips }]);
    }
  }, [open, msgs.length, ctx]);

  useEffect(() => {
    if (open) {
      end.current?.scrollIntoView({ block: "end", behavior: "smooth" });
      field.current?.focus({ preventScroll: true });
    }
  }, [msgs, typing, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // one friendly nudge per visit, never while the chat is open
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("mtb-chat-nudged") === "1";
    } catch {
      /* ignore */
    }
    if (seen || open) return;
    const t = window.setTimeout(() => {
      setNudge(true);
      try {
        sessionStorage.setItem("mtb-chat-nudged", "1");
      } catch {
        /* ignore */
      }
    }, 14000);
    return () => window.clearTimeout(t);
  }, [open]);
  useEffect(() => {
    if (!nudge) return;
    const t = window.setTimeout(() => setNudge(false), 9000);
    return () => window.clearTimeout(t);
  }, [nudge]);

  const push = (m: Omit<Msg, "id">) => setMsgs((old) => [...old, { ...m, id: nextId.current++ }]);

  const send = async (question: string) => {
    const text = question.trim().slice(0, 500);
    if (!text || busy.current) return;
    busy.current = true;
    setInput("");
    push({ role: "user", text });
    setBurst((b) => b + 1);
    window.setTimeout(() => setBurst(0), 1100);
    setTyping(true);

    const r = respond(text, mem.current, ctx);
    mem.current = r.memory;
    const base = 380 + Math.min(r.text.length * 5, 520);
    try {
      if (r.quoteFor) {
        const [q] = await Promise.all([shippingQuote(r.quoteFor), sleep(700)]);
        if (q.ok) {
          push({
            role: "assistant",
            text: quoteText(q.card),
            quote: q.card,
            chips: [
              { label: "Giao hôm nay được không?", ask: "Giao hôm nay được không" },
              { label: "Tư vấn chọn hoa", ask: "Tư vấn chọn hoa" },
            ],
          });
        } else {
          mem.current = { ...mem.current, awaiting: "address" };
          push({
            role: "assistant",
            text:
              q.reason === "outside"
                ? "Địa chỉ này nằm ngoài khu vực giao hoa của tiệm (chỉ giao trong TP. Hồ Chí Minh). Bạn thử địa chỉ khác nhé?"
                : q.reason === "none"
                  ? "Mình chưa tìm thấy địa chỉ này. Bạn thử gõ đủ hơn (số nhà, tên đường, phường) nhé?"
                  : "Dịch vụ tìm địa chỉ đang bận. Bạn vẫn có thể nhập địa chỉ ở bước đặt hàng để xem phí ship chính xác.",
          });
        }
      } else {
        await sleep(base);
        push({
          role: "assistant",
          text: r.text,
          ...(r.products ? { products: r.products } : {}),
          ...(r.chips ? { chips: r.chips } : {}),
        });
      }
    } finally {
      setTyping(false);
      busy.current = false;
    }
  };

  const order = (key: string) => {
    const sel = selectionForKey(key);
    if (!sel) return;
    updateSelection(sel);
    setOpen(false);
    void navigate({ to: "/shop", search: { line: sel.line ?? "card" } });
  };

  // Home has its own corner companion, BLOOM MATCHER, so the chat stays on the other pages.
  if (location.pathname === "/") return null;

  const last = msgs[msgs.length - 1];
  const chips: Chip[] = last && last.role === "assistant" ? (last.chips ?? []) : [];

  return (
    <aside className="bloom-chat">
      {open && (
        <section className="chat-panel" aria-label="CHAT WITH US">
          <header className="chat-head">
            <span className="chat-avatar">
              <BloomMark className="h-full w-full" />
            </span>
            <div className="flex-1">
              <h2>Bloom</h2>
              <p>
                <i className="chat-dot" /> Trợ lý của MADE TO BLOOM
              </p>
            </div>
            <a
              href={`tel:${SHOP_PHONE}`}
              className="chat-head-btn"
              aria-label="Gọi cho tiệm"
              title="Gọi cho tiệm"
            >
              <Phone className="h-4 w-4" />
            </a>
            <a
              href={SHOP_FACEBOOK}
              target="_blank"
              rel="noreferrer"
              className="chat-head-btn"
              aria-label="Nhắn tiệm trên Facebook"
              title="Nhắn tiệm trên Facebook"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <button
              type="button"
              className="chat-head-btn"
              onClick={() => setOpen(false)}
              aria-label="MINIMIZE CHAT"
              title="MINIMIZE CHAT"
            >
              <Minus className="h-4 w-4" />
            </button>
          </header>

          <div className="chat-messages" role="log" aria-live="polite">
            {msgs.map((m) => (
              <div key={m.id} className={m.role === "user" ? "chat-row chat-row-user" : "chat-row"}>
                <p className={m.role === "user" ? "chat-message chat-user" : "chat-message"}>
                  {m.text}
                </p>
                {m.quote && (
                  <div className="chat-quote">
                    <p className="chat-quote-addr">
                      <MapPin aria-hidden="true" /> {m.quote.address}
                    </p>
                    <div className="chat-quote-grid">
                      <span>
                        <small>Khoảng cách</small>
                        {m.quote.km.toFixed(1).replace(".", ",")} km
                      </span>
                      <span>
                        <small>Phí giao</small>
                        {m.quote.fee === 0
                          ? "Miễn phí"
                          : formatVND(m.quote.fee).replace(" VNĐ", "đ")}
                      </span>
                      <span className="chat-quote-wide">
                        <small>Giao sớm nhất</small>
                        {m.quote.earliest}
                      </span>
                    </div>
                  </div>
                )}
                {m.products && (
                  <ul className="chat-products">
                    {m.products.map((key) => {
                      const p = productByKey(key);
                      if (!p) return null;
                      return (
                        <li key={key} className="chat-product">
                          <img src={p.image} alt="" loading="lazy" width={72} height={96} />
                          <div>
                            <p className="chat-product-line">{p.lineName}</p>
                            <h3>{p.name}</h3>
                            <p className="chat-product-meta">
                              {p.packagingLabel ? `${p.packagingLabel} · ` : ""}
                              <b>{formatVND(p.price)}</b>
                            </p>
                            <button
                              type="button"
                              className="chat-product-go"
                              onClick={() => order(key)}
                            >
                              ĐẶT NGAY <ArrowRight aria-hidden="true" />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ))}
            {typing && (
              <div className="chat-row">
                <p className="chat-message chat-typing" aria-label="Bloom đang soạn tin">
                  <i />
                  <i />
                  <i />
                </p>
              </div>
            )}
            <div ref={end} />
          </div>

          {chips.length > 0 && !typing && (
            <div className="chat-chips">
              {chips.map((c) =>
                c.href ? (
                  <a
                    key={c.label}
                    href={c.href}
                    className="chat-chip"
                    {...(c.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                  >
                    {c.label}
                  </a>
                ) : (
                  <button
                    key={c.label}
                    type="button"
                    className="chat-chip"
                    onClick={() => void send(c.ask ?? c.label)}
                  >
                    {c.label}
                  </button>
                ),
              )}
            </div>
          )}

          <form
            className="chat-form"
            onSubmit={(event) => {
              event.preventDefault();
              void send(input);
            }}
          >
            <input
              ref={field}
              aria-label="Câu hỏi của bạn"
              maxLength={500}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi về hoa, giá, phí ship…"
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              aria-label="SEND MESSAGE"
              title="SEND MESSAGE"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            {burst > 0 && (
              <span className="chat-burst" key={burst} aria-hidden="true">
                {Array.from({ length: 8 }, (_, i) => (
                  <i
                    key={i}
                    style={
                      {
                        "--bx": `${(i - 3.5) * 14}px`,
                        "--br": `${(i % 2 ? 1 : -1) * (30 + i * 14)}deg`,
                        "--bd": `${i * 35}ms`,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </span>
            )}
          </form>
        </section>
      )}

      {nudge && !open && (
        <button
          type="button"
          className="chat-nudge"
          onClick={() => {
            setNudge(false);
            setOpen(true);
          }}
        >
          Cần mình chọn hoa giúp bạn không?
        </button>
      )}
      <button
        type="button"
        className="chat-toggle"
        onClick={() => {
          setNudge(false);
          setOpen((v) => !v);
        }}
        aria-label={open ? "CLOSE CHAT" : "CHAT WITH US"}
        aria-expanded={open}
        title="CHAT WITH US"
      >
        <BloomMark className="chat-toggle-mark" />
        <span>CHAT WITH US</span>
      </button>
    </aside>
  );
}
