import curateImg from "@/assets/home/garden-g-curate.webp.asset.json";
import deliverImg from "@/assets/home/garden-g-deliver.webp.asset.json";
import inscribeImg from "@/assets/home/garden-g-inscribe.webp.asset.json";
import preserveImg from "@/assets/home/garden-g-preserve.webp.asset.json";

import { ChapterLabel, CHAPTERS, vars } from "./shared";

const VALUES = [
  {
    word: "CURATE",
    text: "Lựa chọn hoa và phối màu để tạo nên tổng thể hài hòa.",
    src: curateImg.url,
    width: 900,
    height: 1125,
    depth: "-46px",
  },
  {
    word: "PRESERVE",
    text: "Chăm chút để giữ gìn vẻ đẹp của từng bông hoa.",
    src: preserveImg.url,
    width: 900,
    height: 900,
    depth: "-30px",
  },
  {
    word: "INSCRIBE",
    text: "Gửi gắm lời nhắn riêng để món quà trở nên cá nhân và ý nghĩa hơn.",
    src: inscribeImg.url,
    width: 1000,
    height: 800,
    depth: "-38px",
  },
  {
    word: "DELIVER",
    text: "Trao món quà đến người nhận với sự chỉn chu.",
    src: deliverImg.url,
    width: 900,
    height: 1125,
    depth: "-46px",
  },
] as const;

const NUMERALS = ["i", "ii", "iii", "iv"];

/** 04 — THE ART OF GIVING: four values hung like four different rooms of one exhibition. */
export function GivingChapter() {
  return (
    <section
      id={CHAPTERS[3].id}
      data-chapter="4"
      data-par
      className="gh-ch gh-four"
      aria-labelledby="gh-four-title"
    >
      <div className="gh-wrap">
        <header className="gh-four-head">
          <ChapterLabel index={3} />
          <h2 id="gh-four-title" className="gh-title" data-reveal="lines">
            <span className="gh-line">
              <span>THE ART</span>
            </span>{" "}
            <span className="gh-line gh-indent" style={vars({ "--i": 1.5 })}>
              <span>
                <em>of giving</em>
              </span>
            </span>
          </h2>
          <p className="gh-lede" data-reveal="rise" style={vars({ "--d": "450ms" })}>
            Một món quà đẹp không chỉ nằm ở những bông hoa, mà còn ở sự tỉ mỉ trong từng công đoạn chuẩn
            bị.
          </p>
        </header>

        <ol className="gh-gives">
          {VALUES.map((value, i) => (
            <li key={value.word} className="gh-give" data-v={i + 1} data-par>
              <figure className="gh-give-figure" data-reveal="mask">
                <img
                  src={value.src}
                  alt=""
                  width={value.width}
                  height={value.height}
                  loading="lazy"
                  className="gh-par"
                  style={vars({ "--depth": value.depth })}
                />
              </figure>
              <h3 className="gh-give-word" data-reveal="lines">
                <span className="gh-line">
                  <span>{value.word}</span>
                </span>
              </h3>
              <p className="gh-give-text" data-reveal="rise" style={vars({ "--d": "350ms" })}>
                <span aria-hidden="true">{NUMERALS[i]}.</span>
                {value.text}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
