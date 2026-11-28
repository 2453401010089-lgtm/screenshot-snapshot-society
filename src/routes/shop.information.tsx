import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { OrderLines } from "@/components/shop/OrderLines";
import { DeliverySchedule } from "@/components/shop/DeliverySchedule";
import { Button } from "@/components/ui/button";
import { formatDistanceKm, validateDeliverySchedule, type ShippingQuote } from "@/lib/delivery";
import { computeOrder } from "@/lib/catalog";
import { calculateShipping, submitOrder } from "@/lib/order.functions";
import { customerSchema, type CustomerInfo } from "@/lib/order-schema";
import { useOrder } from "@/lib/order-store";

export const Route = createFileRoute("/shop/information")({
  head: () => ({
    meta: [
      { title: "CUSTOMER INFORMATION — MADE TO BLOOM" },
      { name: "description", content: "Điền thông tin nhận hàng và lời nhắn trên thiệp để hoàn tất đơn hàng tại MADE TO BLOOM." },
      { property: "og:title", content: "CUSTOMER INFORMATION — MADE TO BLOOM" },
      { property: "og:description", content: "Điền thông tin nhận hàng và lời nhắn trên thiệp để hoàn tất đơn hàng tại MADE TO BLOOM." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: InformationStep,
});

type FieldErrors = Partial<Record<keyof CustomerInfo, string>>;

function InformationStep() {
  const navigate = useNavigate();
  const { selection, customer, setCustomer, completeOrder } = useOrder();
  const placeOrder = useServerFn(submitOrder);
  const getShipping = useServerFn(calculateShipping);
  const summary = computeOrder(selection);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [shipping, setShipping] = useState<{ address: string; quote: ShippingQuote | null; error: string | null; loading: boolean }>({ address: "", quote: null, error: null, loading: false });
  const [retry, setRetry] = useState(0);
  const shippingCurrent = shipping.address === customer.address;
  const quote = shippingCurrent ? shipping.quote : null;
  useEffect(() => {
    let active = true;
    const address = customer.address;
    setShipping({ address, quote: null, error: null, loading: address.trim().length >= 8 });
    if (address.trim().length < 8) return;
    const timer = setTimeout(async () => {
      try {
        const result = await getShipping({ data: { address } });
        if (active) setShipping({ address, quote: result.ok ? result.quote : null, error: result.ok ? null : result.error, loading: false });
      } catch {
        if (active) setShipping({ address, quote: null, error: "Chưa thể kiểm tra địa chỉ. Vui lòng thử lại.", loading: false });
      }
    }, 1100);
    return () => { active = false; clearTimeout(timer); };
  }, [customer.address, getShipping, retry]);

  const setField = (key: keyof CustomerInfo, value: string) => {
    setCustomer({ ...customer, [key]: value });
    if (errors[key]) setErrors((e) => { const next = { ...e }; delete next[key]; return next; });
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const parsed = customerSchema.safeParse(customer);
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0] as keyof CustomerInfo | undefined;
        if (k && !next[k]) next[k] = issue.message;
      }
      setErrors(next);
      return;
    }

    const schedule = validateDeliverySchedule(parsed.data.deliveryDate, parsed.data.deliveryTime);
    if (!schedule.ok) { setErrors({ [schedule.field]: schedule.message }); return; }
    if (!quote) { setSubmitError("Vui lòng chờ xác định địa chỉ và phí giao hàng trước khi hoàn tất đơn."); return; }
    setSubmitting(true);
    try {
      const result = await placeOrder({ data: { selection, customer: parsed.data, expectedShippingFee: quote.shippingFee } });
      if (!result.ok) { setSubmitError(result.error); setRetry((r) => r + 1); return; }
      completeOrder(result.order);
      await navigate({ to: "/shop/complete" });
    } catch {
      setSubmitError("Chưa thể gửi đơn hàng lúc này. Bạn vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-10 md:px-10 lg:grid-cols-[1.2fr_0.9fr] lg:gap-20 lg:py-14">
      <form onSubmit={onSubmit} noValidate>
        <p className="eyebrow text-coral">STEP 03 · CUSTOMER INFORMATION</p>
        <h1 className="display-lg mt-4 text-burgundy">Thông tin nhận hàng</h1>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">
          Các mục có dấu * là bắt buộc để chúng tôi liên hệ và giao hoa đúng hẹn.
        </p>

        <div className="mt-10 grid gap-8 sm:grid-cols-2">
          <Field
            id="fullName"
            label="Họ và tên *"
            value={customer.fullName}
            onChange={(v) => setField("fullName", v)}
            error={errors.fullName}
            placeholder="Nguyễn Minh Anh"
            autoComplete="name"
          />
          <Field
            id="phone"
            label="Số điện thoại *"
            type="tel"
            value={customer.phone}
            onChange={(v) => setField("phone", v)}
            error={errors.phone}
            placeholder="0909 123 456"
            autoComplete="tel"
          />
        </div>

        <div className="mt-8">
          <Field
            id="email"
            label="Email *"
            type="email"
            value={customer.email}
            onChange={(v) => setField("email", v)}
            error={errors.email}
            placeholder="minhanh@example.com"
            autoComplete="email"
          />
        </div>

        <div className="mt-8">
          <Field
            id="address"
            label="Địa chỉ nhận hàng *"
            value={customer.address}
            onChange={(v) => setField("address", v)}
            error={errors.address}
            placeholder="Số nhà, đường, phường/xã, quận/huyện, thành phố"
            autoComplete="street-address"
          />
        </div>

        <div aria-live="polite" className="mt-3 text-xs leading-6 text-muted-foreground">
          {shippingCurrent && shipping.loading ? <p className="flex items-center gap-2"><Loader2 className="h-3 w-3 animate-spin" />Đang kiểm tra địa chỉ và phí giao hàng…</p> : quote ? <><p className="text-burgundy">{formatDistanceKm(quote.distanceKm)} · {quote.shippingFee === 0 ? "Miễn phí giao hoa" : "Phí giao hoa 15.000 VNĐ"}</p><p>{quote.normalizedAddress}</p></> : shippingCurrent && shipping.error ? <><p role="alert" className="text-destructive">{shipping.error}</p><Button type="button" variant="link" className="px-0" onClick={() => setRetry((r) => r + 1)}>RETRY</Button></> : <p>Chỉ giao trong khu vực TP. Hồ Chí Minh được hỗ trợ.</p>}
          <p className="mt-1">Dữ liệu bản đồ © OpenStreetMap contributors.</p>
        </div>
        <DeliverySchedule date={customer.deliveryDate} time={customer.deliveryTime} onDate={(v) => setField("deliveryDate", v)} onTime={(v) => setField("deliveryTime", v)} dateError={errors.deliveryDate} timeError={errors.deliveryTime} />

        <div className="mt-8">
          <label htmlFor="cardMessage" className="eyebrow block text-[0.62rem] text-muted-foreground">
            Lời nhắn trên thiệp (không bắt buộc)
          </label>
          <textarea
            id="cardMessage"
            rows={3}
            value={customer.cardMessage}
            onChange={(e) => setField("cardMessage", e.target.value)}
            aria-invalid={Boolean(errors.cardMessage)}
            placeholder="Viết vài dòng bạn muốn gửi kèm món quà..."
            className="field-bloom resize-none"
          />
          {errors.cardMessage && <p className="mt-2 text-xs text-destructive">{errors.cardMessage}</p>}
        </div>

        {selection.qrMemory && (
          <div className="mt-8">
            <Field
              id="qrLink"
              label="Liên kết video hoặc lời nhắn thoại cho QR Memory (không bắt buộc)"
              value={customer.qrLink}
              onChange={(v) => setField("qrLink", v)}
              error={errors.qrLink}
              placeholder="Bạn có thể điền liên kết ngay hoặc gửi sau khi xác nhận đơn"
            />
          </div>
        )}

        <div className="mt-8">
          <label htmlFor="note" className="eyebrow block text-[0.62rem] text-muted-foreground">
            Ghi chú đơn hàng (không bắt buộc)
          </label>
          <textarea
            id="note"
            rows={2}
            value={customer.note}
            onChange={(e) => setField("note", e.target.value)}
            aria-invalid={Boolean(errors.note)}
            placeholder="Khung giờ giao hàng mong muốn hoặc lưu ý khác..."
            className="field-bloom resize-none"
          />
          {errors.note && <p className="mt-2 text-xs text-destructive">{errors.note}</p>}
        </div>

        {submitError && (
          <p role="alert" className="mt-6 border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {submitError}
          </p>
        )}

        <div className="mt-12 flex flex-col-reverse gap-4 sm:flex-row sm:justify-between">
          <Link to="/shop/review" className="btn-line">
            <ArrowLeft className="h-4 w-4" /> BACK
          </Link>
          <Button type="submit" disabled={submitting} className="btn-bloom h-auto rounded-none">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> PROCESSING
              </>
            ) : (
              <>
                COMPLETE ORDER <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </form>

      <aside className="lg:sticky lg:top-36 lg:self-start">
        <div className="border border-border bg-card p-6 md:p-8">
          <p className="eyebrow text-burgundy">ORDER SUMMARY</p>
          <div className="mt-6 flex items-center gap-5">
            <img src={summary.image} alt={summary.productName} className="h-24 w-20 object-cover" />
            <div>
              <p className="font-display text-2xl text-burgundy">{summary.productName}</p>
              <p className="mt-1 text-sm text-muted-foreground">{summary.variantValue}</p>
              {summary.packagingLabel && <p className="text-xs text-muted-foreground">{summary.packagingLabel}</p>}
            </div>
          </div>
          <div className="mt-6">
            <OrderLines summary={summary} shippingFee={quote?.shippingFee ?? null} />
          </div>
        </div>
      </aside>
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  placeholder,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string | undefined;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="eyebrow block text-[0.62rem] text-muted-foreground">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        className="field-bloom"
      />
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
    </div>
  );
}
