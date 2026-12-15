import { useState } from "react";

import deskImg from "@/assets/home/garden-ch5-desk.webp.asset.json";

import { ChapterLabel, CHAPTERS, FlowerMark, vars } from "./shared";

const LETTERS = [
  {
    id: "love",
    kind: "postcard",
    title: "Một lời yêu thương chưa kịp nói",
    body: "Em đã định nói từ mùa hoa trước. Hôm nay, cho em gửi lời thương ấy theo đoá hoa này nhé.",
    tilt: -4,
  },
  {
    id: "thanks",
    kind: "envelope",
    title: "Một lời cảm ơn chân thành",
    body: "Cảm ơn mẹ vì những điều lặng lẽ. Con chưa nói đủ, nên xin gửi hoa nói thay.",
    tilt: 3,
  },
  {
    id: "sorry",
    kind: "sheet",
    title: "Một lời xin lỗi dịu dàng",
    body: "Mình xin lỗi vì đã vội vàng hôm đó. Mong chúng ta lại ngồi bên nhau như trước.",
    tilt: 2,
  },
  {
    id: "self",
    kind: "note",
    title: "Một lời nhắc yêu thương chính mình",
    body: "Gửi mình của hôm nay: bạn đã cố gắng nhiều rồi. Hãy dịu dàng với chính mình nhé.",
    tilt: -2.5,
  },
] as const;

/** 05 — LETTERS FROM THE GARDEN: brand-written sample notes on a writing desk. Not customer reviews. */
export function LettersChapter() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <section
      id={CHAPTERS[3].id}
      data-chapter="4"
      data-par
      className="gh-ch gh-five"
      aria-labelledby="gh-five-title"
    >
      <div className="gh-five-bg" aria-hidden="true">
        <img src={deskImg.url} alt="" width={1920} height={1088} loading="lazy" />
      </div>
      <div className="gh-wrap">
        <header className="gh-five-head">
          <ChapterLabel index={3} />
          <h2 id="gh-five-title" className="gh-title" data-reveal="lines">
            <span className="gh-line">
              <span>LETTERS FROM</span>
            </span>{" "}
            <span className="gh-line gh-indent" style={vars({ "--i": 1.5 })}>
              <span>
                <em>the garden</em>
              </span>
            </span>
          </h2>
          <p className="gh-lede" data-reveal="rise" style={vars({ "--d": "450ms" })}>
            Trên chiếc bàn viết giữa vườn là những mẩu thư mẫu do MADE TO BLOOM chấp bút, để gợi ý cho
            điều bạn muốn gửi. Hãy chạm vào một lá thư để mở.
          </p>
        </header>

        <ul className="gh-letters">
          {LETTERS.map((letter, i) => {
            const isOpen = open === letter.id;
            return (
              <li key={letter.id} data-kind={letter.kind} data-reveal="rise" style={vars({ "--d": `${i * 160}ms` })}>
                <button
                  type="button"
                  className="gh-mail"
                  aria-pressed={isOpen}
                  aria-label={`${isOpen ? "Gấp" : "Mở"} lá thư: ${letter.title}`}
                  style={vars({ "--tilt": `${letter.tilt}deg` })}
                  onClick={() => setOpen(isOpen ? null : letter.id)}
                >
                  <span className="gh-mail-inner">
                    <span className="gh-mail-face gh-mail-front" aria-hidden={isOpen}>
                      <span className="gh-mail-stamp" aria-hidden="true">
                        <FlowerMark />
                      </span>
                      <span className="gh-mail-no">Thư số 0{i + 1}</span>
                      <span className="gh-mail-title">{letter.title}</span>
                      <span className="gh-mail-open">OPEN LETTER</span>
                    </span>
                    <span className="gh-mail-face gh-mail-back" aria-hidden={!isOpen}>
                      <span className="gh-mail-body">{letter.body}</span>
                      <span className="gh-mail-sign">Thông điệp mẫu · MADE TO BLOOM</span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
