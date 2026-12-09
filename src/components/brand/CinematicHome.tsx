import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, Check, Clock3, MapPin, PenLine, QrCode, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import garden from "@/assets/intro-garden.webp";
import studio from "@/assets/about.webp";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  CARD_DESIGNS,
  FLOWERS,
  LINES,
  LINE_ORDER,
  SIGNATURES,
  formatVND,
  type Selection,
} from "@/lib/catalog";
import { useOrder } from "@/lib/order-store";
import { BloomScene } from "./BloomScene";
import { Reveal } from "./Reveal";

const PIECES = [
  {
    line: "card" as const,
    name: "BLUSH NOTE",
    image: CARD_DESIGNS["velvet-letter"].image,
    description:
      "Một sản phẩm thiệp hoa độc lập. Sắc hồng mềm mại, dành cho những lời thương còn chưa kịp nói.",
    price: 239000,
    selection: { line: "card", cardDesign: "velvet-letter" } as Partial<Selection>,
  },
  {
    line: "single" as const,
    name: "HYDRANGEA",
    image: FLOWERS.hydrangea.images.round,
    description:
      "Hoa cẩm tú cầu trong hộp mica tròn. Một mẫu hoàn chỉnh gợi lời cảm ơn chân thành từ trái tim.",
    price: 399000,
    selection: { line: "single", flower: "hydrangea", packaging: "round" } as Partial<Selection>,
  },
  {
    line: "signature" as const,
    name: "PEACH GLOW",
    image: SIGNATURES["ivory-muse"].images.round,
    description:
      "Bản phối có sẵn trong hộp mica tròn. Một món quà để lưu giữ những lời yêu thương.",
    price: 699000,
    selection: {
      line: "signature",
      signature: "ivory-muse",
      packaging: "round",
    } as Partial<Selection>,
  },
];
type Piece = (typeof PIECES)[number];
const EMOTIONS = [
  {
    label: "LOVE",
    text: "Một lời yêu",
    piece: {
      line: "single" as const,
      name: "ROSE",
      image: FLOWERS.rose.images.round,
      description:
        "Hoa hồng gợi tình yêu sâu đậm và sự trân trọng. Mẫu hoàn chỉnh trong hộp mica tròn.",
      price: 399000,
      selection: { line: "single", flower: "rose", packaging: "round" } as Partial<Selection>,
    },
  },
  { label: "GRATITUDE", text: "Một lời cảm ơn", piece: PIECES[1] },
  {
    label: "CELEBRATION",
    text: "Một lời chúc mừng",
    piece: {
      line: "single" as const,
      name: "SUNFLOWER",
      image: FLOWERS.sunflower.images.bag,
      description:
        "Hoa hướng dương mang tinh thần lạc quan, trong túi mica có quai. Mẫu hoàn chỉnh có sẵn.",
      price: 299000,
      selection: { line: "single", flower: "sunflower", packaging: "bag" } as Partial<Selection>,
    },
  },
  {
    label: "COMFORT",
    text: "Một chút bình yên",
    piece: {
      line: "card" as const,
      name: "GREEN SERENADE",
      image: CARD_DESIGNS["card-09"].image,
      description: CARD_DESIGNS["card-09"].mood,
      price: 239000,
      selection: { line: "card", cardDesign: "card-09" } as Partial<Selection>,
    },
  },
];
function Photo({
  piece,
  onOpen,
  className = "",
}: {
  piece: Piece;
  onOpen: (piece: Piece) => void;
  className?: string;
}) {
  return (
    <Button
      variant="ghost"
      className={`home-photo ${className}`}
      onClick={() => onOpen(piece)}
      aria-label={`VIEW ${piece.name}`}
    >
      <img src={piece.image} alt={piece.name} loading="lazy" />
      <span className="photo-inspect">
        <ArrowRight size={20} />
      </span>
    </Button>
  );
}
export function CinematicHome() {
  const [detail, setDetail] = useState<Piece | null>(null);
  const { updateSelection } = useOrder();
  const navigate = useNavigate();
  const order = (piece: Piece) => {
    updateSelection(piece.selection);
    setDetail(null);
    void navigate({ to: "/shop", search: { line: piece.line } });
  };
  return (
    <>
      <section className="cinema-hero">
        <img src={garden} className="cinema-background" alt="" aria-hidden="true" />
        <div className="cinema-scrim" />
        <div className="hero-heading">
          <p className="home-kicker">SCENTED WAX FLOWERS · SAIGON</p>
          <h1>
            MADE TO <em>BLOOM</em>
          </h1>
          <p className="hero-slogan">BLOOM YOUR FEELINGS</p>
        </div>
        <BloomScene />
        <div className="hero-bottom">
          <div>
            <p className="hero-note">
              Có những điều khó nói thành lời.
              <br />
              Hãy để một món quà hoa nói thay bạn.
            </p>
            <div className="hero-actions">
              <Button asChild>
                <Link to="/collection">
                  EXPLORE COLLECTION <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/shop" search={{ line: undefined }}>
                  ORDER NOW
                </Link>
              </Button>
            </div>
          </div>
          <div className="hero-caption">
            <span>01 — THE FIRST FEELING</span>
            <p>
              Ba dòng sản phẩm.
              <br />
              45 cách gửi một lời thương.
            </p>
          </div>
        </div>
        <a className="hero-scroll" href="#three-forms" aria-label="DISCOVER THE BLOOMS">
          <ArrowDown size={17} />
        </a>
      </section>
      <Forms onOpen={setDetail} />
      <section className="mica-story">
        <div className="mica-art">
          <img
            src={studio}
            alt="Hoa và các mẫu hộp mica trong không gian trưng bày"
            loading="lazy"
          />
        </div>
        <div className="mica-overlay" />
        <Reveal className="mica-copy">
          <p className="home-kicker">02 — THE MICA REVELATION</p>
          <h2 className="home-title">
            A little world.
            <br />
            <em>A lasting feeling.</em>
          </h2>
          <p className="home-body">
            Scented Wax Flowers trong những hình thái quà tặng được thiết kế sẵn. Mica trong suốt để
            từng sắc hoa được nhìn thấy — và để món quà trở thành một phần nhỏ trong không gian của
            người nhận.
          </p>
          <p className="home-body mt-5">
            Túi mica có quai, hộp mica tròn và hộp mica chữ nhật: ba cách nâng niu một cảm xúc.
            BLOOM CARD có ngôn ngữ riêng của một tấm thiệp hoa.
          </p>
          <Button asChild variant="outline" className="mt-8">
            <Link to="/our-story">
              OUR STORY <ArrowRight />
            </Link>
          </Button>
        </Reveal>
      </section>
      <Memory />
      <Emotions onOpen={setDetail} />
      <section className="home-service">
        <Reveal>
          <p className="home-kicker">05 — THE JOURNEY TO YOU</p>
          <h2 className="home-title">
            Chosen with feeling.
            <br />
            <em>Sent with care.</em>
          </h2>
        </Reveal>
        <div className="service-grid">
          {[
            {
              Icon: Check,
              title: "READY-MADE BLOOMS",
              body: "45 mẫu hoàn chỉnh do MADE TO BLOOM thiết kế. Bạn chọn mẫu yêu thích, không cần tự phối hoa.",
            },
            {
              Icon: PenLine,
              title: "YOUR OWN WORDS",
              body: "Lời nhắn bút trắng miễn phí, tối đa 100 ký tự. QR MEMORY tùy chọn thêm 35.000đ.",
            },
            {
              Icon: Clock3,
              title: "YOUR DELIVERY TIME",
              body: "Chọn ngày và giờ trong khung 08:00–21:00. Giao trong ngày cần ít nhất 2 giờ chuẩn bị; giờ giao cần tiệm xác nhận.",
            },
            {
              Icon: MapPin,
              title: "FROM SAIGON",
              body: "49 Đinh Tiên Hoàng, phường Tân Định, TP.HCM. Khoảng cách đường thẳng ≤3 km miễn phí; >3 km: 15.000đ/đơn tại địa chỉ được hỗ trợ.",
            },
          ].map(({ Icon, title, body }, i) => (
            <Reveal key={title} delay={i * 90} className="service-item">
              <Icon size={25} />
              <h3>{title}</h3>
              <p>{body}</p>
            </Reveal>
          ))}
        </div>
        <Button asChild variant="link" className="mt-5 p-0">
          <Link to="/about">
            ABOUT US <ArrowRight />
          </Link>
        </Button>
      </section>
      <section className="museum-invitation">
        <img src={garden} alt="" aria-hidden="true" loading="lazy" />
        <div className="invitation-veil" />
        <Reveal className="invitation-copy">
          <p className="home-kicker">06 — AN INVITATION</p>
          <h2 className="home-title">
            Find your
            <br />
            <em>kind of bloom.</em>
          </h2>
          <p>
            45 mẫu hoa. Ba dòng sản phẩm.
            <br />
            Một cảm xúc chỉ bạn biết cách gửi đi.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link to="/collection">
                ENTER THE COLLECTION <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/shop" search={{ line: undefined }}>
                ORDER NOW
              </Link>
            </Button>
          </div>
        </Reveal>
      </section>
      <Dialog
        open={Boolean(detail)}
        onOpenChange={(open) => {
          if (!open) setDetail(null);
        }}
      >
        <DialogContent className="home-detail">
          {detail && (
            <>
              <img src={detail.image} alt={detail.name} />
              <div>
                <p className="home-kicker">{LINES[detail.line].name}</p>
                <DialogTitle className="font-display mt-4 text-3xl text-burgundy">
                  {detail.name}
                </DialogTitle>
                <DialogDescription className="mt-5 leading-7">
                  {detail.description}
                </DialogDescription>
                <p className="mt-6 text-xl text-burgundy">{formatVND(detail.price)}</p>
                <Button className="mt-8 w-full" onClick={() => order(detail)}>
                  ORDER THIS BLOOM <ArrowRight />
                </Button>
                <Button asChild variant="link" className="mt-3 w-full">
                  <Link to="/collection">VIEW COLLECTION</Link>
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
function Forms({ onOpen }: { onOpen: (piece: Piece) => void }) {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (window.innerWidth < 768) return;
      const progress = Math.max(
        0,
        Math.min(0.999, -rect.top / Math.max(1, rect.height - window.innerHeight)),
      );
      setActive(Math.min(2, Math.floor(progress * 3)));
      el.style.setProperty("--chapter-progress", String(progress));
    };
    const scroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    update();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, []);
  const choose = (i: number) => {
    if (window.innerWidth < 768) {
      setActive(i);
      return;
    }
    const el = section.current;
    if (!el) return;
    window.scrollTo({
      top:
        window.scrollY +
        el.getBoundingClientRect().top +
        (el.offsetHeight - window.innerHeight) * ((i + 0.15) / 3),
      behavior: "smooth",
    });
  };
  return (
    <section id="three-forms" className="forms-scroll" ref={section}>
      <div className="forms-stage">
        <div className="forms-top">
          <p className="home-kicker">THREE WAYS TO BLOOM</p>
          <span className="text-xs text-olive">0{active + 1} / 03</span>
        </div>
        <div className="forms-content">
          {PIECES.map((piece, i) => (
            <div
              className="form-chapter"
              key={piece.line}
              data-active={active === i}
              aria-hidden={active !== i}
              inert={active !== i}
            >
              <div className="form-text">
                <span className="form-number">0{i + 1}</span>
                <h2 className="home-title">{LINES[piece.line].name}</h2>
                <p className="home-body">{piece.description}</p>
                <p className="form-price">
                  Từ {formatVND(LINES[piece.line].fromPrice)} · 15 mẫu có sẵn
                </p>
                <Button asChild variant="outline">
                  <Link to="/collection">
                    DISCOVER PIECES <ArrowRight />
                  </Link>
                </Button>
              </div>
              <div className="form-exhibit">
                <div className="exhibit-arch" />
                <Photo piece={piece} onOpen={onOpen} />
                <div className="exhibit-plinth" />
                <p className="exhibit-label">
                  {piece.name} <span>{formatVND(piece.price)}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
        <div className="form-tabs" role="tablist" aria-label="Dòng sản phẩm">
          {LINE_ORDER.map((line, i) => (
            <Button
              variant="ghost"
              role="tab"
              aria-selected={active === i}
              key={line}
              onClick={() => choose(i)}
            >
              0{i + 1} <span>{LINES[line].name}</span>
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
}
function Memory() {
  const [preview, setPreview] = useState(false);
  return (
    <section className="memory-section">
      <Reveal className="memory-intro">
        <p className="home-kicker">03 — PERSONALIZED MEMORY</p>
        <h2 className="home-title">
          Your words.
          <br />
          <em>Their keepsake.</em>
        </h2>
        <p className="home-body">
          Một món quà đã đẹp. Một lời nhắn của bạn khiến nó có ý nghĩa riêng. Viết lời nhắn và QR là
          dịch vụ tùy chọn — không phải điều kiện để mua hoa.
        </p>
      </Reveal>
      <Reveal className="memory-stage">
        <div className="memory-sheet">
          <span className="memory-corner">MADE TO BLOOM</span>
          <p className="memory-handwriting">
            Gửi bạn một chút
            <br />
            dịu dàng hôm nay.
          </p>
          <Button
            variant="ghost"
            className="memory-qr"
            onClick={() => setPreview(!preview)}
            aria-expanded={preview}
            aria-label="PREVIEW MEMORY"
          >
            <QrCode size={48} />
            <span>{preview ? "CLOSE MEMORY" : "PREVIEW MEMORY"}</span>
          </Button>
          {preview && (
            <div className="memory-message">
              <span>Ví dụ lời nhắn</span>
              <p>
                “Cảm ơn vì đã luôn ở bên cạnh.
                <br />
                Mong những ngày của bạn
                <br />
                đều có một chút nắng.”
              </p>
              <Button
                variant="ghost"
                size="icon"
                aria-label="CLOSE MEMORY"
                onClick={() => setPreview(false)}
              >
                <X />
              </Button>
            </div>
          )}
        </div>
        <div className="memory-services">
          <div>
            <PenLine size={19} />
            <h3>PERSONAL MESSAGE</h3>
            <p>
              Miễn phí · tối đa 100 ký tự
              <br />3 kiểu chữ hỗ trợ tiếng Việt
            </p>
          </div>
          <div>
            <QrCode size={19} />
            <h3>QR MEMORY</h3>
            <p>
              +35.000đ khi chọn
              <br />
              Liên kết hoặc nội dung gửi sau
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
function Emotions({ onOpen }: { onOpen: (piece: Piece) => void }) {
  const [active, setActive] = useState(0);
  const emotion = EMOTIONS[active] ?? EMOTIONS[0];
  const piece = emotion?.piece;
  if (!emotion || !piece) return null;
  return (
    <section className="emotion-section">
      <Reveal className="emotion-heading">
        <p className="home-kicker">04 — WHAT'S YOUR FEELING?</p>
        <h2 className="home-title">
          Let a bloom
          <br />
          <em>say it for you.</em>
        </h2>
        <p className="home-body">
          Bạn muốn gửi đi điều gì hôm nay?
          <br />
          Một vài gợi ý từ những mẫu hoa có sẵn.
        </p>
        <div className="emotion-tabs" role="tablist" aria-label="Cảm xúc">
          {EMOTIONS.map((item, i) => (
            <Button
              role="tab"
              aria-selected={active === i}
              variant={active === i ? "default" : "outline"}
              key={item.label}
              onClick={() => setActive(i)}
            >
              {item.label}
            </Button>
          ))}
        </div>
        <p className="emotion-meaning" aria-live="polite">
          {emotion.text}
        </p>
      </Reveal>
      <div className="emotion-result" key={emotion.label}>
        <Photo piece={piece} onOpen={onOpen} />
        <div className="emotion-label">
          <p className="home-kicker">{LINES[piece.line].name}</p>
          <h3>{piece.name}</h3>
          <p>{formatVND(piece.price)}</p>
          <Button variant="link" onClick={() => onOpen(piece)}>
            VIEW THIS BLOOM <ArrowRight />
          </Button>
        </div>
      </div>
    </section>
  );
}
