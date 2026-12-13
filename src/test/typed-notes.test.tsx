import { act, cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { TypedNotes } from "@/components/home/TypedNotes";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("waits for the question to finish before typing the first answer", () => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: false })));
  const view = render(<TypedNotes entered={false} />);
  act(() => vi.advanceTimersByTime(5000));
  expect(view.container.textContent).toBe("");
  view.rerender(<TypedNotes entered={true} />);
  act(() => vi.advanceTimersByTime(99));
  expect(view.container.textContent).toBe("");
  act(() => vi.advanceTimersByTime(1));
  expect(view.container.textContent).toBe("C");
  act(() => vi.advanceTimersByTime(48));
  expect(view.container.textContent).toBe("Co");
});

it("shows a complete static first answer with reduced motion", () => {
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: true })));
  const view = render(<TypedNotes entered={true} />);
  expect(view.container.textContent).toBe("Con thương mẹ nhiều lắm");
});