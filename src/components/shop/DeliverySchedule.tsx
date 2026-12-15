import { useEffect, useRef, useState } from "react";
import { format, parseISO } from "date-fns";
import { vi } from "date-fns/locale";
import { CalendarIcon, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DELIVERY_TIME_NOTICE,
  MIN_LEAD_TIME_HOURS,
  formatDateVi,
  getSuggestedDeliveryDate,
  getVietnamNow,
} from "@/lib/delivery";

export function DeliverySchedule({ date, time, onDate, onTime, dateError, timeError }: {
  date: string; time: string; onDate: (value: string) => void; onTime: (value: string) => void;
  dateError?: string | undefined; timeError?: string | undefined;
}) {
  const [today, setToday] = useState("");
  const [minimumTime, setMinimumTime] = useState("08:00");
  const [todayUnavailable, setTodayUnavailable] = useState(false);
  const [suggestedDate, setSuggestedDate] = useState("");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const update = () => {
      const now = getVietnamNow();
      const suggestion = getSuggestedDeliveryDate();
      setToday(now.dateStr);
      setTodayUnavailable(suggestion.todayUnavailable);
      setSuggestedDate(suggestion.dateStr);
      setMinimumTime(suggestion.minTodayTime ?? "21:01");
    };
    update();
    const interval = setInterval(update, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!date && suggestedDate) {
      onDate(suggestedDate);
    }
  }, [date, suggestedDate, onDate]);

  const selected = date ? parseISO(date) : undefined;
  return (
    <section className="mt-10 border-y border-border py-8">
      <h2 className="eyebrow text-burgundy">DELIVERY SCHEDULING</h2>
      <p className="mt-3 text-sm text-muted-foreground">
        Giờ giao hoa: 08:00–21:00 (giờ Việt Nam). Giao trong ngày cần đặt trước tối thiểu {MIN_LEAD_TIME_HOURS} giờ.
      </p>
      {todayUnavailable && suggestedDate && (
        <p className="mt-2 text-xs text-burgundy">
          Hôm nay không còn khung giờ giao phù hợp (cần tối thiểu {MIN_LEAD_TIME_HOURS} giờ chuẩn bị). Hệ thống gợi ý ngày kế tiếp: {formatDateVi(suggestedDate)}.
        </p>
      )}
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <label id="delivery-date-label" className="eyebrow block text-[0.62rem] text-muted-foreground">Ngày giao hàng *</label>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button type="button" variant="ghost" aria-labelledby="delivery-date-label" aria-invalid={Boolean(dateError)} className="mt-2 h-12 w-full justify-start rounded-none border-b border-border px-0 text-ink">
                <CalendarIcon />{selected ? format(selected, "dd/MM/yyyy") : "Chọn ngày giao hoa"}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-0">
              <Calendar mode="single" locale={vi} selected={selected} {...(selected ? { defaultMonth: selected } : {})} disabled={(day) => !today || format(day, "yyyy-MM-dd") < today || (format(day, "yyyy-MM-dd") === today && todayUnavailable)} onSelect={(day) => { if (day) { onDate(format(day, "yyyy-MM-dd")); setOpen(false); } }} className="pointer-events-auto" />
            </PopoverContent>
          </Popover>
          {dateError && <p role="alert" className="mt-2 text-xs text-destructive">{dateError}</p>}
        </div>
        <div>
          <label htmlFor="deliveryTime" className="eyebrow block text-[0.62rem] text-muted-foreground">Giờ giao hàng *</label>
          <TimePicker
            time={time}
            onTime={onTime}
            minTime={date === today ? minimumTime : "08:00"}
            invalid={Boolean(timeError)}
          />
          {timeError && <p role="alert" className="mt-2 text-xs text-destructive">{timeError}</p>}
        </div>
      </div>
      <p className="mt-5 text-xs leading-6 text-muted-foreground">{DELIVERY_TIME_NOTICE}</p>
    </section>
  );
}

const ITEM = 40; // px per row of a wheel
const HOURS = Array.from({ length: 14 }, (_, i) => 8 + i); // 08 … 21
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5); // 00 … 55
const two = (n: number) => String(n).padStart(2, "0");
const toMinutes = (t: string) => {
  const m = /^(\d{2}):(\d{2})$/.exec(t);
  return m ? Number(m[1]) * 60 + Number(m[2]) : 8 * 60;
};

/** One scrolling column, like the wheels of an alarm clock. */
function Wheel({
  items,
  index,
  onIndex,
  disabled,
  label,
}: {
  items: string[];
  index: number;
  onIndex: (i: number) => void;
  disabled: (i: number) => boolean;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const el = ref.current;
    if (el && Math.round(el.scrollTop / ITEM) !== index) {
      el.scrollTo({ top: index * ITEM, behavior: el.scrollTop === 0 ? "auto" : "smooth" });
    }
  }, [index, items.length]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const settle = () => {
    const el = ref.current;
    if (!el) return;
    let i = Math.max(0, Math.min(items.length - 1, Math.round(el.scrollTop / ITEM)));
    if (disabled(i)) {
      let best = -1;
      for (let k = 0; k < items.length; k++) {
        if (!disabled(k) && (best < 0 || Math.abs(k - i) < Math.abs(best - i))) best = k;
      }
      if (best >= 0) i = best;
    }
    el.scrollTo({ top: i * ITEM, behavior: "smooth" });
    onIndex(i);
  };

  return (
    <div className="flex-1">
      <p className="eyebrow mb-1 text-center text-[0.55rem] text-muted-foreground">{label}</p>
      <div
        ref={ref}
        role="listbox"
        aria-label={label}
        onScroll={() => {
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(settle, 110);
        }}
        className="h-[200px] snap-y snap-mandatory overflow-y-auto overscroll-contain py-[80px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((it, i) => (
          <button
            key={it}
            type="button"
            role="option"
            aria-selected={i === index}
            disabled={disabled(i)}
            onClick={() => ref.current?.scrollTo({ top: i * ITEM, behavior: "smooth" })}
            className={`flex h-10 w-full snap-center items-center justify-center font-display text-2xl transition-all ${
              i === index ? "scale-110 text-burgundy" : "text-ink/45"
            } ${disabled(i) ? "opacity-25" : ""}`}
          >
            {it}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Delivery time: a wheel for hours (08–21) and one for minutes, instead of the browser's own control. */
function TimePicker({
  time,
  onTime,
  minTime,
  invalid,
}: {
  time: string;
  onTime: (v: string) => void;
  minTime: string;
  invalid: boolean;
}) {
  const [open, setOpen] = useState(false);
  const minMin = Math.max(8 * 60, toMinutes(minTime));
  const cur = time ? toMinutes(time) : minMin;
  const hour = Math.min(21, Math.max(8, Math.floor(cur / 60)));
  const minute = hour === 21 ? 0 : Math.round((cur % 60) / 5) * 5 % 60;

  const minuteItems = hour === 21 ? ["00"] : MINUTES.map(two);
  const hourDisabled = (i: number) => {
    const h = HOURS[i]!;
    return h * 60 + (h === 21 ? 0 : 55) < minMin;
  };
  const minuteDisabled = (i: number) => hour * 60 + (hour === 21 ? 0 : MINUTES[i]!) < minMin;

  const commit = (h: number, m: number) => {
    let total = h * 60 + (h === 21 ? 0 : m);
    if (total < minMin) total = Math.ceil(minMin / 5) * 5;
    total = Math.min(total, 21 * 60);
    onTime(`${two(Math.floor(total / 60))}:${two(total % 60)}`);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (v && !time) commit(hour, minute);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id="deliveryTime"
          type="button"
          variant="ghost"
          aria-invalid={invalid}
          className="mt-2 h-12 w-full justify-start rounded-none border-b border-border px-0 text-ink hover:bg-transparent hover:text-ink data-[state=open]:bg-transparent"
        >
          <Clock3 className="text-burgundy" />
          {time ? `${time}` : "Chọn giờ giao hoa"}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64 p-4">
        <div className="relative">
          <div className="pointer-events-none absolute inset-x-0 top-[calc(50%+0.7rem)] h-10 -translate-y-1/2 rounded-lg bg-burgundy/10" />
          <div className="relative flex items-center gap-2">
            <Wheel
              label="GIỜ"
              items={HOURS.map(two)}
              index={HOURS.indexOf(hour)}
              disabled={hourDisabled}
              onIndex={(i) => commit(HOURS[i]!, minute)}
            />
            <span className="mt-4 font-display text-2xl text-burgundy">:</span>
            <Wheel
              label="PHÚT"
              items={minuteItems}
              index={Math.min(minuteItems.length - 1, minute / 5)}
              disabled={minuteDisabled}
              onIndex={(i) => commit(hour, i * 5)}
            />
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-5 h-[70px] bg-gradient-to-b from-popover to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[70px] bg-gradient-to-t from-popover to-transparent" />
        </div>
        <p className="mt-2 text-center text-[0.7rem] text-muted-foreground">Giao từ 08:00 đến 21:00</p>
        <Button type="button" onClick={() => setOpen(false)} className="btn-bloom mt-3 h-auto w-full rounded-none">
          XONG
        </Button>
      </PopoverContent>
    </Popover>
  );
}
