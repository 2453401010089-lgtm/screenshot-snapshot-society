import { MapPin } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";

import type { AddressSuggestion } from "@/lib/address-search";
import { createDemoAddressSuggestions } from "@/lib/demo-address";

interface AddressAutocompleteProps {
  value: string;
  hasCoords: boolean;
  onTextChange: (text: string) => void;
  onSelect: (suggestion: AddressSuggestion) => void;
  error?: string | undefined;
}

export function AddressAutocomplete({
  value,
  hasCoords,
  onTextChange,
  onSelect,
  error,
}: AddressAutocompleteProps) {
  const listId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  // Suggestions are generated instantly on the device, so they never wait on a map service.
  const suggestions = useMemo(
    () => (hasCoords ? [] : createDemoAddressSuggestions(value)),
    [value, hasCoords],
  );

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, []);

  useEffect(() => {
    setActiveIndex(0);
    setOpen(suggestions.length > 0);
  }, [suggestions]);

  const pickSuggestion = (item: AddressSuggestion) => {
    setOpen(false);
    onSelect(item);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!open || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      const item = suggestions[activeIndex];
      if (item) {
        e.preventDefault();
        pickSuggestion(item);
      }
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor="address" className="eyebrow block text-[0.62rem] text-muted-foreground">
        Địa chỉ nhận hàng *
      </label>
      <input
        id="address"
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-invalid={Boolean(error)}
        value={value}
        onChange={(e) => onTextChange(e.target.value)}
        onFocus={() => {
          if (suggestions.length > 0) setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        placeholder="Nhập số nhà, tên đường, phường, quận tại TP.HCM..."
        autoComplete="off"
        className="field-bloom"
      />

      {open && suggestions.length > 0 && (
        <div
          id={listId}
          role="listbox"
          className="absolute z-30 mt-1 max-h-72 w-full overflow-auto border border-border bg-card shadow-lg"
        >
          {suggestions.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={idx === activeIndex}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pickSuggestion(item)}
              className={`flex w-full items-start gap-2.5 border-b border-border/60 px-3.5 py-2.5 text-left text-sm transition-colors last:border-b-0 ${
                idx === activeIndex ? "bg-muted text-burgundy" : "hover:bg-muted/60"
              }`}
            >
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                <MapPin className="h-4 w-4 text-burgundy" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-ink">{item.name}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {item.fullAddress.startsWith(`${item.name}, `)
                    ? item.fullAddress.slice(item.name.length + 2)
                    : "TP. Hồ Chí Minh"}
                </span>
              </span>
              {!item.inSupportedArea && (
                <span className="mt-0.5 shrink-0 rounded-full border border-border px-2 py-0.5 text-[0.65rem] text-muted-foreground">
                  Ngoài vùng giao
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
