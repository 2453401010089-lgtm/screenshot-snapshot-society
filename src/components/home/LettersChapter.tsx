import { useState } from "react";

import deskImg from "@/assets/home/garden-ch5-desk.webp.asset.json";

import { ChapterLabel, CHAPTERS, FlowerMark, vars } from "./shared";

const LETTERS = [
  {
    id: "love",
    kind: "postcard",
    title: "Một lời yêu thương chưa kịp nói",
    body: "Em đã định nói từ mùa hoa trước. Hôm nay, cho em gửi lời thương ấy theo đoá hoa này nhé.",
    tilt: -3,
  },
  {
    id: "thanks",
    kind: "envelope",
    title: "Một lời cảm ơn chân thành",
    body: "Cảm ơn mẹ vì những điều lặng lẽ. Con chưa nói đủ, nên xin gửi hoa nói thay.",
    tilt: 2.5,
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
  {
    id: "birthday",
    kind: "kraft",
    title: "Một lời chúc sinh nhật",
    body: "Sinh nhật vui nhé! Mong mỗi ngày của bạn đều thơm như đoá hoa này.",
    tilt: -2,
  },
  {
    id: "congrats",
    kind: "parchment",
    title: "Một lời chúc mừng",
    body: "Chúc mừng bạn đã đi đến hôm nay. Mình tự hào về từng bước bạn đã bước.",
    tilt: 3,
  },
  {
    id: "miss",
    kind: "envelope",
    title: "Một lời nhớ nhung",
    body: "Dạo này mình nhớ bạn nhiều lắm. Hoa không biết nói, nên mình viết giùm hoa vài dòng.",
    tilt: -2.5,
  },
  {
    id: "teacher",
    kind: "postcard",
    title: "Một lời tri ân thầy cô",
    body: "Cảm ơn thầy cô đã kiên nhẫn dìu em qua những ngày khó. Em sẽ nhớ mãi.",
    tilt: 2.5,
  },
  {
    id: "care",
    kind: "note",
    title: "Một lời hỏi thăm",
    body: "Mau khoẻ nhé. Khi bạn khoẻ lại, mình sẽ cùng đi uống trà như đã hẹn.",
    tilt: -3,
  },
  {
    id: "anniv",
    kind: "parchment",
    title: "Một lời kỷ niệm",
    body: "Cảm ơn anh vì đã ở lại. Thêm một năm nữa, em vẫn chọn anh.",
    tilt: -2,
  },
  {
    id: "farewell",
    kind: "kraft",
    title: "Một lời tiễn đưa",
    body: "Đường xa nhớ giữ gìn sức khoẻ. Vườn hoa này luôn có chỗ cho bạn quay về.",
    tilt: 2.5,
  },
  {
    id: "baby",
    kind: "sheet",
    title: "Một lời chào bé yêu",
    body: "Chào con, chào bé nhỏ. Cả nhà đã chờ con từ mùa hoa đầu tiên.",
    tilt: -2.5,
  },
] as const;

/** 04 — LETTERS FROM THE GARDEN: brand-written sample notes on a writing desk. Not customer reviews. */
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
      <div className="gh-wrap gh-five-layout">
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
          <ul className="gh-five-tags" aria-hidden="true" data-reveal="rise" style={vars({ "--d": "700ms" })}>
            {LETTERS.map((letter) => (
              <li key={letter.id}>{letter.title.replace("Một lời ", "")}</li>
            ))}
          </ul>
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
