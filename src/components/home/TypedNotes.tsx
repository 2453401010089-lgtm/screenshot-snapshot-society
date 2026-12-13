import { useEffect, useState } from "react";

const NOTES = ["Con thương mẹ nhiều lắm", "Mình xin lỗi nha", "Cảm ơn vì đã ở đây",
  "Ba ơi, con nhớ ba",
  "Em thích anh, từ lâu rồi",
  "Chúc bạn luôn rực rỡ",
  "Xa mấy mình vẫn là bạn thân",
  "Hôm nay mình giỏi lắm rồi",
].map((n) =>
  Array.from(n.normalize("NFC")),
);

/** The answers to the opening question, typed and erased by hand, one after another. */
export function TypedNotes({ entered }: { entered: boolean }) {
  const [state, setState] = useState({ note: 0, length: 0, erasing: false });

  useEffect(() => {
    if (!entered) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const length = NOTES[0]?.length ?? 0;
      if (state.note !== 0 || state.length !== length || state.erasing)
        setState({ note: 0, length, erasing: false });
      return;
    }
    const { note, length, erasing } = state;
    const full = NOTES[note]?.length ?? 0;
    // The parent enables typing only after the question's reveal finishes.
    let wait = erasing ? 22 : 48;
    if (!erasing && note === 0 && length === 0) wait = 100;
    if (!erasing && length === full) wait = 1500;
    const timer = window.setTimeout(() => {
      if (!erasing && length === full) setState({ note, length, erasing: true });
      else if (erasing && length === 0)
        setState({ note: (note + 1) % NOTES.length, length: 0, erasing: false });
      else setState({ note, length: length + (erasing ? -1 : 1), erasing });
    }, wait);
    return () => window.clearTimeout(timer);
  }, [entered, state]);

  return (
    <p className="gh-one-note" aria-hidden="true">
      {NOTES[state.note]?.slice(0, state.length).join("")}
      <span className="gh-one-caret" />
    </p>
  );
}
