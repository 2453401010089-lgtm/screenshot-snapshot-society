import { Link } from "@tanstack/react-router";
import { useEffect, useRef, type ReactNode } from "react";

import cover from "@/assets/story/story-cover.webp.asset.json";
import details from "@/assets/story/story-details.webp.asset.json";
import making from "@/assets/story/story-making.webp.asset.json";
import petals from "@/assets/story/story-petals.webp.asset.json";
import sketch from "@/assets/story/story-sketch.webp.asset.json";
import stem from "@/assets/story/story-stem.webp.asset.json";
import writing from "@/assets/story/story-writing.webp.asset.json";
import { CARD_DESIGNS, FLOWERS, SIGNATURES } from "@/lib/catalog";

/** Product photographs come from the shared catalog so the story can never show something the shop does not sell. */
const PHOTO = {
  card: CARD_DESIGNS["card-13"].image,
  single: FLOWERS.rose.images.bag,
  signature: SIGNATURES["coral-reverie"].images.bag,
  keepCard: CARD_DESIGNS["velvet-letter"].image,
  keepRound: SIGNATURES["ivory-muse"].images.round,
  keepRect: SIGNATURES["velvet-hour"].images.rect,
};

const EXPRESSIONS = [
  { key: "card", name: "BLOOM CARD", note: "nhẹ nhàng và tinh tế", src: PHOTO.card, w: 1254, h: 1254, alt: "Thiệp hoa BLOOM CARD" },
  { key: "single", name: "SINGLE BLOOM", note: "giản dị nhưng đầy ý nghĩa", src: PHOTO.single, w: 1050, h: 1400, alt: "SINGLE BLOOM trong túi mica có quai" },
  { key: "signature", name: "SIGNATURE BLOOM", note: "nổi bật và giàu tính nghệ thuật", src: PHOTO.signature, w: 1046, h: 1400, alt: "SIGNATURE BLOOM trong túi mica có quai" },
] as const;

/** A photograph mounted on the page like a print: full image, never cropped. */
function Print({
  src,
  alt,
  w,
  h,
  className = "",
  tape = false,
  eager = false,
  children,
}: {
  src: string;
  alt: string;
  w: number;
  h: number;
  className?: string;
  tape?: boolean;
  eager?: boolean;
  children?: ReactNode;
}) {
  return (
    <figure className={`os-print ${className}`} data-os data-tape={tape ? "" : undefined}>
      <img
        src={src}
        alt={alt}
        width={w}
        height={h}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        decoding="async"
      />
      {children}
    </figure>
  );
}

/** Decorative stand-in for a QR code; it encodes nothing and is hidden from assistive technology. */
function QrMotif() {
  const cells: ReactNode[] = [];
  const size = 11;
  const finder = (x: number, y: number) =>
    (x < 3 && y < 3) || (x > size - 4 && y < 3) || (x < 3 && y > size - 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const on = finder(x, y) || (!finder(x - 1, y) && !finder(x + 1, y) && !finder(x, y - 1) && !finder(x, y + 1) && (x * 7 + y * 13 + x * y) % 3 === 0);
      if (on) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
    }
  }
  return (
    <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="os-qr-code" shapeRendering="crispEdges">
      {cells}
    </svg>
  );
}

export function StoryBook() {
  const root = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-os]"));
    if (typeof IntersectionObserver === "undefined") return;
    // Anything already on screen stays visible, so the page never blinks when it becomes interactive.
    for (const item of items) {
      if (item.getBoundingClientRect().top < window.innerHeight) item.dataset["in"] = "";
    }
    el.dataset["ready"] = "";
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset["in"] = "";
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    for (const item of items) io.observe(item);
    return () => io.disconnect();
  }, []);

  return (
    <div className="os" ref={root}>
      {/* Cover */}
      <section className="os-cover" aria-labelledby="os-title">
        <div className="os-mast">
          <span>MADE TO BLOOM</span>
          <span className="os-mast-mid">THE MAKING OF A FEELING</span>
          <span>SAIGON</span>
        </div>
        <h1 id="os-title" className="os-title">
          <span>OUR</span>
          <span>STORY</span>
        </h1>
        <div className="os-cover-photo os-drift">
          <Print src={cover.url} alt="Những bông hoa sáp, cánh hoa và dải ruy băng trên nền giấy" w={1100} h={1467} tape eager />
          <p className="os-slip" data-os>
            Có những cảm xúc xứng đáng được lưu giữ lâu hơn một khoảnh khắc.
          </p>
        </div>
        <img
          className="os-cover-sketch"
          src={sketch.url}
          alt="Bản phác thảo bút chì một bông hoa hồng"
          width={1024}
          height={1024}
          decoding="async"
        />
        <div className="os-cover-text">
          <p className="os-deck">A story about flowers, feelings and the art of keeping.</p>
          <p className="os-body">
            MADE TO BLOOM là một thương hiệu sáng tạo quà tặng hoa tại Sài Gòn, tập trung vào hoa sáp có hương thơm và
            thiệp hoa thủ công.
          </p>
        </div>
      </section>

      {/* Beyond the bloom */}
      <section className="os-bloom" aria-labelledby="os-bloom-title">
        <Print
          className="os-bloom-petals"
          src={petals.url}
          alt="Cận cảnh những lớp cánh hoa hồng phấn"
          w={1100}
          h={1375}
        />
        <h2 id="os-bloom-title" className="os-bloom-title" data-os>
          Beyond <em>the</em> Bloom
        </h2>
        <div className="os-bloom-text" data-os>
          <p className="os-body os-dropcap">
            Hoa tươi luôn mang một vẻ đẹp đặc biệt, nhưng vẻ đẹp ấy thường chỉ tồn tại trong một khoảng thời gian ngắn.
            MADE TO BLOOM lựa chọn hoa sáp có hương thơm như một cách tiếp cận khác với nghệ thuật hoa: lưu giữ hình
            dáng, màu sắc và cảm xúc lâu hơn.
          </p>
          <p className="os-body">
            Từng cánh hoa được tạo hình và sắp đặt cẩn thận, hướng đến vẻ mềm mại, tự nhiên và hài hòa. Hương thơm nhẹ
            nhàng góp thêm một tầng cảm nhận, khiến món quà không chỉ được ngắm nhìn mà còn gợi nhớ qua khứu giác.
          </p>
          <p className="os-body">
            Với chúng mình, giá trị của hoa không chỉ nằm ở thời điểm nó nở rộ, mà còn ở những cảm xúc vẫn còn đọng lại
            sau đó.
          </p>
        </div>
        <div className="os-bloom-making os-drift">
          <Print src={making.url} alt="Đôi tay đang sắp đặt một bó hoa nhỏ trên bàn làm việc" w={1100} h={733} tape>
            <figcaption className="os-hand">tạo hình và sắp đặt, từng cánh một</figcaption>
          </Print>
        </div>
        <blockquote className="os-quote os-bloom-quote" data-os>
          Not just a flower, <span>but a feeling that remains.</span>
        </blockquote>
      </section>

      {/* Three expressions of feeling */}
      <section className="os-three" aria-labelledby="os-three-title">
        <h2 id="os-three-title" className="os-rule-title" data-os>
          <span>THREE EXPRESSIONS OF FEELING</span>
        </h2>
        <div className="os-three-text" data-os>
          <p className="os-lead">
            Tại MADE TO BLOOM, chúng mình không muốn giới hạn hoa trong một hình thức cố định. Cùng một chất liệu hoa,
            nhưng cách kết hợp, sắp đặt và trình bày có thể tạo nên những sắc thái cảm xúc khác nhau.
          </p>
          <div>
            <p className="os-body">
              Từ cảm hứng ấy, ba dòng sáng tạo được hình thành. Mỗi dòng đại diện cho một cách gửi trao tình cảm: có khi
              nhẹ nhàng và tinh tế, có khi giản dị nhưng đầy ý nghĩa, cũng có khi nổi bật và giàu tính nghệ thuật.
            </p>
            <p className="os-body">
              Ba cách thể hiện, nhưng cùng bắt đầu từ một mong muốn: giúp mỗi người tìm được hình thức phù hợp nhất để
              nói lên điều mình muốn gửi gắm.
            </p>
          </div>
        </div>
        <div className="os-trio">
          {EXPRESSIONS.map((e) => (
            <Print key={e.key} className={`os-trio-${e.key}`} src={e.src} alt={e.alt} w={e.w} h={e.h} tape={e.key === "single"}>
              <figcaption>
                <span className="os-trio-name">{e.name}</span>
                <span className="os-hand">{e.note}</span>
              </figcaption>
            </Print>
          ))}
        </div>
        <blockquote className="os-quote os-three-quote" data-os>
          Different forms. <span>One language of feelings.</span>
        </blockquote>
      </section>

      {/* The art of keeping */}
      <section className="os-keep os-leaf" aria-labelledby="os-keep-title">
        <div className="os-keep-inner">
          <h2 id="os-keep-title" className="os-keep-title" data-os>
            <em>The art of</em>
            KEEPING
          </h2>
          <p className="os-lead os-keep-lead" data-os>
            Tại MADE TO BLOOM, chúng mình tin rằng cách một món quà được trình bày cũng góp phần tạo nên cảm xúc của
            người nhận. Vì vậy, mỗi sáng tạo đều được chăm chút từ hình thức bên trong đến cách bao bọc bên ngoài.
          </p>

          <div className="os-cluster os-keep-cards">
            <Print className="os-cluster-main" src={PHOTO.keepCard} alt="Thiệp hoa BLOOM CARD sắc hồng" w={1120} h={1400} tape />
            <Print
              className="os-cluster-side"
              src={details.url}
              alt="Ruy băng, thẻ giấy, giấy viết và bút trên nền giấy"
              w={1100}
              h={733}
            />
          </div>
          <p className="os-body os-keep-p1" data-os>
            Với BLOOM CARD, cảm hứng nằm ở việc kết hợp vẻ đẹp của hoa và nghệ thuật thiệp viết tay. Một tấm thiệp không
            chỉ truyền tải lời nhắn, mà còn trở thành một món quà nhỏ có thể được lưu giữ như kỷ niệm.
          </p>

          <p className="os-body os-keep-p2" data-os>
            Với những thiết kế hoa đặt trong hộp mica, chúng mình hướng đến cảm giác như đang sở hữu một tác phẩm hoa thu
            nhỏ. Chất liệu trong suốt giúp tôn lên vẻ đẹp của từng cánh hoa, đồng thời biến món quà thành một vật phẩm có
            thể trưng bày trong không gian riêng.
          </p>
          <div className="os-cluster os-keep-mica">
            <Print className="os-cluster-main" src={PHOTO.keepRound} alt="Thiết kế hoa trong hộp mica tròn" w={1050} h={1400} />
            <Print className="os-cluster-side" src={PHOTO.keepRect} alt="Thiết kế hoa trong hộp mica chữ nhật" w={1254} h={1254} tape />
          </div>

          <div className="os-keep-end" data-os>
            <p className="os-body">
              Dù là một tấm thiệp hoa hay một hộp hoa được sắp đặt tỉ mỉ, điều MADE TO BLOOM muốn gửi gắm vẫn giống
              nhau: mỗi món quà đều xứng đáng có một cách lưu giữ riêng.
            </p>
            <blockquote className="os-quote">
              Some gifts are meant to be opened. <span>Some are meant to be kept.</span>
            </blockquote>
          </div>
        </div>
      </section>

      {/* Every gift has a personal touch */}
      <section className="os-touch os-leaf" aria-labelledby="os-touch-title">
        <div className="os-touch-inner">
          <div className="os-touch-art">
            <Print src={writing.url} alt="Bàn tay cầm bút trắng chuẩn bị viết lên tấm thiệp" w={1100} h={1375} />
            <p className="os-slip os-touch-slip" data-os>
              Gửi bạn, một điều mình vẫn luôn muốn nói…
            </p>
            <div className="os-qr" data-os>
              <QrMotif />
              <span>QR MEMORY</span>
            </div>
          </div>
          <div className="os-touch-text">
            <h2 id="os-touch-title" className="os-touch-title" data-os>
              Every gift has <em>a personal touch</em>
            </h2>
            <div data-os>
              <p className="os-body">
                Chúng mình tin rằng mỗi người đều có một câu chuyện muốn gửi gắm qua món quà của mình. Vì vậy, MADE TO
                BLOOM luôn dành sự quan tâm cho những chi tiết nhỏ có thể khiến món quà mang dấu ấn cá nhân hơn.
              </p>
              <p className="os-body">
                Một dòng chữ viết tay, một lời nhắn dành riêng cho người nhận, hay một kỷ niệm được lưu giữ bằng công
                nghệ – tất cả đều có thể trở thành một phần của câu chuyện phía sau món quà.
              </p>
              <p className="os-body">
                Điều chúng mình hướng đến không chỉ là tạo ra một sản phẩm đẹp mắt, mà còn là giúp người tặng truyền tải
                được cảm xúc của mình theo cách chân thành nhất.
              </p>
            </div>
            <blockquote className="os-quote" data-os>
              Because the smallest details <span>can hold the biggest feelings.</span>
            </blockquote>
          </div>
        </div>
      </section>

      {/* Let your feelings bloom */}
      <section className="os-end" aria-labelledby="os-end-title">
        <div className="os-end-stem os-drift">
          <Print src={stem.url} alt="Một bông hoa hồng nằm trên nền giấy" w={1100} h={1467} tape />
        </div>
        <div className="os-end-text">
          <h2 id="os-end-title" className="os-end-title" data-os>
            LET YOUR FEELINGS BLOOM
          </h2>
          <div data-os>
            <p className="os-lead">
              Mỗi bông hoa đều có cách nở riêng, cũng như mỗi người có một cách thể hiện tình cảm khác nhau.
            </p>
            <p className="os-body">
              MADE TO BLOOM hy vọng rằng những sáng tạo của chúng mình sẽ trở thành một phần trong những khoảnh khắc
              đáng nhớ của bạn – từ những dịp đặc biệt đến những ngày bình thường cần một lời yêu thương.
            </p>
            <p className="os-body">Cảm ơn bạn đã ghé thăm khu vườn nhỏ của MADE TO BLOOM.</p>
          </div>
          <p className="os-slogan" data-os>
            BLOOM YOUR <em>FEELINGS.</em>
          </p>
          <Link to="/collection" className="btn-bloom os-end-cta" data-os>
            EXPLORE COLLECTION
          </Link>
        </div>
      </section>
    </div>
  );
}
