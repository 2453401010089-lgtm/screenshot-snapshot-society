import { useEffect, useRef, useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { ArrowUp, MessageCircle, Minus, Flower2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { answerBloomQuestion } from "@/lib/bloom-chat";

const QUICK = [
  { label: "CHOOSE A BLOOM", question: "Tư vấn chọn hoa" },
  { label: "DELIVERY", question: "Phí ship và giờ giao hàng" },
  { label: "QR MEMORY", question: "Hướng dẫn quét QR" },
  { label: "FLOWER CARE", question: "Cách bảo quản hoa" },
];
export function BloomChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Xin chào! Mình là trợ lý tự động của MADE TO BLOOM. Bạn muốn tìm một món quà hay hỏi về dịch vụ?",
    },
  ]);
  const end = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const location = useLocation();
  useEffect(() => {
    if (open) {
      end.current?.scrollIntoView({ block: "nearest" });
      field.current?.focus();
    }
  }, [messages, open]);
  const send = (question: string) => {
    const text = question.trim().slice(0, 500);
    if (!text) return;
    setMessages((old) => [
      ...old,
      { role: "user", text },
      { role: "assistant", text: answerBloomQuestion(text) },
    ]);
    setInput("");
  };
  // The intro remains uninterrupted; Home reveals the widget only after its gate closes.
  const [intro, setIntro] = useState(true);
  useEffect(() => {
    const check = () =>
      setIntro(
        Boolean(document.querySelector("[data-garden-intro]")) ||
          document.body.style.overflow === "hidden",
      );
    const observer = new MutationObserver(check);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style"],
    });
    check();
    return () => observer.disconnect();
  }, [location.pathname]);
  if (intro && location.pathname === "/") return null;
  return (
    <aside className="bloom-chat">
      {open && (
        <section className="chat-panel" aria-label="CHAT WITH US">
          <header className="flex items-center gap-3 border-b border-border p-5">
            <Flower2 className="h-6 w-6 text-burgundy" />
            <div className="flex-1">
              <h2 className="text-sm font-medium text-burgundy">CHAT WITH US</h2>
              <p className="mt-1 text-xs text-muted-foreground">Trợ lý tự động · MADE TO BLOOM</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setOpen(false)}
              aria-label="MINIMIZE CHAT"
              title="MINIMIZE CHAT"
            >
              <Minus />
            </Button>
          </header>
          <div className="chat-messages" role="log" aria-live="polite">
            {messages.map((message, i) => (
              <p
                key={i}
                className={message.role === "user" ? "chat-message chat-user" : "chat-message"}
              >
                {message.text}
              </p>
            ))}
            <div ref={end} />
          </div>
          <div className="flex flex-wrap gap-2 px-4 pb-4">
            {QUICK.map((item) => (
              <Button
                key={item.label}
                variant="outline"
                size="sm"
                className="chat-quick"
                onClick={() => send(item.question)}
              >
                {item.label}
              </Button>
            ))}
          </div>
          <form
            className="flex items-center gap-2 border-t border-border p-4"
            onSubmit={(event) => {
              event.preventDefault();
              send(input);
            }}
          >
            <input
              ref={field}
              aria-label="Câu hỏi của bạn"
              maxLength={500}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Bạn muốn hỏi điều gì?"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
            <Button
              size="icon"
              disabled={!input.trim()}
              type="submit"
              aria-label="SEND MESSAGE"
              title="SEND MESSAGE"
            >
              <ArrowUp />
            </Button>
          </form>
        </section>
      )}
      <Button
        className="chat-toggle"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "CLOSE CHAT" : "CHAT WITH US"}
        aria-expanded={open}
        title="CHAT WITH US"
      >
        <MessageCircle className="h-5 w-5" />
        <span>CHAT WITH US</span>
      </Button>
    </aside>
  );
}
