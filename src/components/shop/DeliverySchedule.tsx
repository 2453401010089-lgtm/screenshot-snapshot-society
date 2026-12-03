import { useEffect, useState } from "react";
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
          <div className="relative">
            <Clock3 className="pointer-events-none absolute left-0 top-5 h-4 w-4 text-burgundy" />
            <input id="deliveryTime" type="time" step={60} min={date === today ? minimumTime : "08:00"} max="21:00" required value={time} onChange={(e) => onTime(e.target.value)} aria-invalid={Boolean(timeError)} className="field-bloom pl-7" />
          </div>
          {timeError && <p role="alert" className="mt-2 text-xs text-destructive">{timeError}</p>}
        </div>
      </div>
      <p className="mt-5 text-xs leading-6 text-muted-foreground">{DELIVERY_TIME_NOTICE}</p>
    </section>
  );
}