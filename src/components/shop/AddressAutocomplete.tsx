import { MapPin } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { AddressSuggestion } from "@/lib/address-search";
import { createDemoAddressSuggestions, DEMO_ADDRESS_NOTICE } from "@/lib/demo-address";
import { calculateShippingFee, haversineDistanceKm, VERIFIED_STORE_COORDS } from "@/lib/delivery";

interface AddressAutocompleteProps {
  value: string;
  hasCoords: boolean;
  onTextChange: (text: string) => void;
  onSelect: (suggestion: AddressSuggestion) => void;
  error?: string | undefined;
}

export function AddressAutocomplete({ value, hasCoords, onTextChange, onSelect, error }: AddressAutocompleteProps) {
  const listId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const suggestions = useMemo(() => createDemoAddressSuggestions(value), [value]);
  const visible = open && !hasCoords && suggestions.length > 0;

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const pickSuggestion = (item: AddressSuggestion) => {
    setOpen(false);
    onSelect(item);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (suggestions.length === 0 || hasCoords) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => {
        if (!visible) return 0;
        return (index + (event.key === "ArrowDown" ? 1 : -1) + suggestions.length) % suggestions.length;
      });
    }
    if (event.key === "Enter" && visible) {
      event.preventDefault();
      const selected = suggestions[activeIndex];
      if (selected) pickSuggestion(selected);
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
        aria-expanded={visible}
        aria-controls={visible ? listId : undefined}
        aria-activedescendant={visible ? `${listId}-${activeIndex}` : undefined}
        aria-autocomplete="list"
        aria-describedby={`${listId}-notice`}
        aria-invalid={Boolean(error)}
        value={value}
        onChange={(event) => {
          setActiveIndex(0);
          setOpen(true);
          onTextChange(event.target.value);
        }}
        onFocus={() => { if (!hasCoords) setOpen(true); }}
        onKeyDown={handleKeyDown}
        placeholder="Nhập số nhà, tên đường, phường, quận tại TP.HCM..."
        autoComplete="off"
        className="field-bloom pr-8"
      />
      <p id={`${listId}-notice`} className="mt-1.5 text-xs leading-5 text-muted-foreground">
        {DEMO_ADDRESS_NOTICE}
      </p>
      {visible && (
        <div id={listId} role="listbox" aria-label="Gợi ý địa chỉ mô phỏng"
          className="absolute z-30 mt-1 max-h-72 w-full overflow-auto border border-border bg-card shadow-lg">
          {suggestions.map((item, index) => {
            const fee = VERIFIED_STORE_COORDS
              ? calculateShippingFee(haversineDistanceKm(VERIFIED_STORE_COORDS, item)) : null;
            return (
              <button key={item.id} id={`${listId}-${index}`} type="button" role="option"
                aria-selected={index === activeIndex}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => pickSuggestion(item)}
                className={`flex w-full items-start gap-2.5 border-b border-border/60 px-3.5 py-2.5 text-left text-sm transition-colors last:border-b-0 ${
                  index === activeIndex ? "bg-muted text-burgundy" : "hover:bg-muted/60"
                }`}>
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-burgundy/70" />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-ink">{item.name}</span>
                  <span className="block text-xs leading-5 text-muted-foreground">{item.fullAddress}</span>
                  <span className="mt-1 block text-[11px] text-burgundy">
                    {fee === null ? "Chưa có phí giao hàng" : fee === 0 ? "Phí mô phỏng: miễn phí giao hoa" : "Phí mô phỏng: 15.000 VNĐ"}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
      {error && <p role="alert" className="mt-2 text-xs text-destructive">{error}</p>}
    </div>
  );
}
