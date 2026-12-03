import { useServerFn } from "@tanstack/react-start";
import { Loader2, MapPin, Search } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  extractHouseNumberPrefix,
  searchPhotonAddresses,
  type AddressSuggestion,
} from "@/lib/address-search";
import { searchAddressFallback } from "@/lib/order.functions";

interface AddressAutocompleteProps {
  value: string;
  hasCoords: boolean;
  onTextChange: (text: string) => void;
  onSelect: (suggestion: AddressSuggestion, extractedHouseNumber?: string | null) => void;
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
  const abortRef = useRef<AbortController | null>(null);
  const fallbackSearch = useServerFn(searchAddressFallback);

  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [photonError, setPhotonError] = useState<string | null>(null);
  const [fallbackLoading, setFallbackLoading] = useState(false);
  const [fallbackError, setFallbackError] = useState<string | null>(null);
  const [noResults, setNoResults] = useState(false);
  const [outsideWarning, setOutsideWarning] = useState<string | null>(null);
  const [missingHouseNote, setMissingHouseNote] = useState(false);
  const [autoFilledHouse, setAutoFilledHouse] = useState<string | null>(null);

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
    if (hasCoords) {
      setOpen(false);
      setLoading(false);
      setPhotonError(null);
      setNoResults(false);
      return;
    }
    const trimmed = value.trim();
    if (trimmed.length < 2) {
      abortRef.current?.abort();
      setSuggestions([]);
      setOpen(false);
      setLoading(false);
      setPhotonError(null);
      setFallbackError(null);
      setNoResults(false);
      return;
    }

    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);
      setPhotonError(null);
      setFallbackError(null);
      setNoResults(false);
      try {
        const results = await searchPhotonAddresses(trimmed, controller.signal);
        if (controller.signal.aborted) return;
        setSuggestions(results);
        setActiveIndex(results.length > 0 ? 0 : -1);
        setNoResults(results.length === 0);
        setOpen(true);
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        setSuggestions([]);
        setPhotonError("Dịch vụ gợi ý địa chỉ tạm thời không phản hồi. Bạn có thể bấm tìm bằng bản đồ dự phòng.");
        setOpen(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [value, hasCoords]);

  const runFallback = async () => {
    const trimmed = value.trim();
    if (trimmed.length < 2 || fallbackLoading) return;
    setFallbackLoading(true);
    setFallbackError(null);
    setNoResults(false);
    try {
      const res = await fallbackSearch({ data: { query: trimmed } });
      if (!res.ok) {
        setFallbackError(res.error);
        setSuggestions([]);
      } else {
        setSuggestions(res.suggestions);
        setActiveIndex(res.suggestions.length > 0 ? 0 : -1);
        setNoResults(res.suggestions.length === 0);
        setPhotonError(null);
        setOpen(true);
      }
    } catch {
      setFallbackError("Không thể kết nối bản đồ dự phòng. Vui lòng thử lại.");
    } finally {
      setFallbackLoading(false);
    }
  };

  const pickSuggestion = (item: AddressSuggestion) => {
    if (!item.inSupportedArea) {
      setOutsideWarning("Hiện chưa hỗ trợ giao ngoài TP. Hồ Chí Minh.");
      setMissingHouseNote(false);
      setAutoFilledHouse(null);
      setOpen(false);
      return;
    }
    const { houseNumber } = extractHouseNumberPrefix(value);
    const extracted = !item.hasHouseNumber ? houseNumber : null;
    setOutsideWarning(null);
    setMissingHouseNote(!item.hasHouseNumber);
    setAutoFilledHouse(extracted);
    setOpen(false);
    setSuggestions([]);
    onSelect(item, extracted);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (e.key === "ArrowDown" && open && suggestions.length > 0) {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % suggestions.length);
      return;
    }
    if (e.key === "ArrowUp" && open && suggestions.length > 0) {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
      return;
    }
    if (e.key === "Enter") {
      if (open && activeIndex >= 0 && suggestions[activeIndex]) {
        e.preventDefault();
        pickSuggestion(suggestions[activeIndex]);
      } else if (photonError || noResults) {
        e.preventDefault();
        void runFallback();
      }
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor="address" className="eyebrow block text-[0.62rem] text-muted-foreground">
        Địa chỉ nhận hàng *
      </label>
      <div className="relative">
        <input
          id="address"
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-invalid={Boolean(error || outsideWarning)}
          value={value}
          onChange={(e) => {
            setOutsideWarning(null);
            setMissingHouseNote(false);
            setAutoFilledHouse(null);
            onTextChange(e.target.value);
          }}
          onFocus={() => {
            if (!hasCoords && (suggestions.length > 0 || noResults || photonError)) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Nhập tên đường, số nhà, phường, quận hoặc tên địa điểm tại TP.HCM..."
          autoComplete="off"
          className="field-bloom pr-8"
        />
        {(loading || fallbackLoading) && (
          <Loader2 className="pointer-events-none absolute right-1 top-5 h-4 w-4 animate-spin text-burgundy" />
        )}
      </div>

      <p className="mt-1.5 text-xs text-muted-foreground">
        Thêm tên phường/quận để tìm chính xác hơn.
      </p>

      {open && (suggestions.length > 0 || noResults || photonError || fallbackError) && (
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
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-burgundy/70" />
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-ink">{item.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{item.fullAddress}</span>
                {!item.inSupportedArea && (
                  <span className="mt-0.5 block text-[11px] text-destructive">Ngoài khu vực TP.HCM</span>
                )}
              </span>
            </button>
          ))}

          {noResults && !photonError && (
            <div className="px-4 py-3 text-xs text-muted-foreground">
              <p>Không tìm thấy địa chỉ phù hợp. Hãy thử thêm tên phường/quận hoặc dùng tìm kiếm dự phòng.</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={fallbackLoading}
                onClick={() => void runFallback()}
                className="mt-2 h-8 gap-1.5 rounded-none text-xs"
              >
                <Search className="h-3.5 w-3.5" />
                {fallbackLoading ? "Đang tìm..." : "Tìm bằng bản đồ dự phòng"}
              </Button>
            </div>
          )}

          {(photonError || fallbackError) && (
            <div role="alert" className="px-4 py-3 text-xs text-destructive">
              <p>{fallbackError ?? photonError}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={fallbackLoading}
                onClick={() => void runFallback()}
                className="mt-2 h-8 gap-1.5 rounded-none text-xs text-ink"
              >
                <Search className="h-3.5 w-3.5" />
                {fallbackLoading ? "Đang tìm..." : "Thử tìm bằng bản đồ dự phòng"}
              </Button>
            </div>
          )}
        </div>
      )}

      {outsideWarning && (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {outsideWarning}
        </p>
      )}
      {missingHouseNote && hasCoords && (
        <p className="mt-2 text-xs text-burgundy">
          {autoFilledHouse
            ? `Đã tự động điền "Số ${autoFilledHouse}" vào ô Địa chỉ chi tiết bên dưới. Bạn có thể bổ sung thêm hẻm, tầng hoặc căn hộ nếu cần.`
            : "Địa điểm đã chọn ở mức đường/phường. Bạn vui lòng điền thêm số nhà, tầng hoặc căn hộ ở ô bên dưới để giao chính xác."}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}