import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { useCallback, useMemo, useRef, useState, type FormEvent } from "react";

import { AddressAutocomplete } from "@/components/shop/AddressAutocomplete";
import { OrderLines } from "@/components/shop/OrderLines";
import { DeliverySchedule } from "@/components/shop/DeliverySchedule";
import { Button } from "@/components/ui/button";
import type { AddressSuggestion } from "@/lib/address-search";
import {
  VERIFIED_STORE_COORDS,
  calculateShippingFee,
  formatDistanceKm,
  haversineDistanceKm,
  isWithinHcmc,
  validateDeliverySchedule,
} from "@/lib/delivery";
import {
  MESSAGE_FONTS,
  MESSAGE_FONT_ORDER,
  PERSONAL_MESSAGE_MAX_LENGTH,
  computeOrder,
  type MessageFontId,
} from "@/lib/catalog";
import { submitOrder } from "@/lib/order.functions";
import { customerSchema, type CustomerInfo } from "@/lib/order-schema";
import { useOrder } from "@/lib/order-store";

const OUT_OF_ZONE_MESSAGE =
  "Địa chỉ này nằm ngoài khu vực giao hàng. Hiện tiệm chỉ giao trong nội thành TP. Hồ Chí Minh, bạn vui lòng chọn địa chỉ khác nhé.";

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
  const summary = computeOrder(selection);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const idempotencyKeyRef = useRef<string>(
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `mtb-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  );

  const quote = useMemo(() => {
    if (customer.deliveryLat === null || customer.deliveryLng === null || !VERIFIED_STORE_COORDS) {
      return null;
    }
    if (!isWithinHcmc({ lat: customer.deliveryLat, lng: customer.deliveryLng }, customer.address)) {
      return null;
    }
    const distanceKm = haversineDistanceKm(VERIFIED_STORE_COORDS, {
      lat: customer.deliveryLat,
      lng: customer.deliveryLng,
    });
    const shippingFee = calculateShippingFee(distanceKm);
    return { distanceKm, shippingFee, isFree: shippingFee === 0 };
  }, [customer.deliveryLat, customer.deliveryLng, customer.address]);

  const setField = useCallback(
    <K extends keyof CustomerInfo>(key: K, value: CustomerInfo[K]) => {
      setCustomer({ ...customer, [key]: value });
      setErrors((e) => {
        if (!e[key]) return e;
        const next = { ...e };
        delete next[key];
        return next;
      });
    },
    [customer, setCustomer],
  );

  const handleAddressTextChange = (text: string) => {
    setCustomer({
      ...customer,
      address: text,
      deliveryLat: null,
      deliveryLng: null,
    });
    if (errors.address) {
      setErrors((e) => {
        const next = { ...e };
        delete next.address;
        return next;
      });
    }
  };

  const handleAddressSelect = (suggestion: AddressSuggestion) => {
    const inZone = isWithinHcmc({ lat: suggestion.lat, lng: suggestion.lng }, suggestion.fullAddress);
    setCustomer({
      ...customer,
      address: suggestion.fullAddress,
      addressDetail: "",
      deliveryLat: suggestion.lat,
      deliveryLng: suggestion.lng,
    });
    setErrors((e) => {
      const next = { ...e };
      if (inZone) delete next.address;
      else next.address = OUT_OF_ZONE_MESSAGE;
      return next;
    });
  };

  // bring the first field with a problem into view: the form is long and errors can sit off-screen
  const showFirstError = (keys: string[]) => {
    const ids: Record<string, string> = { deliveryDate: "delivery-date-label" };
    const order = [
      "fullName",
      "phone",
      "email",
      "address",
      "deliveryDate",
      "deliveryTime",
      "cardMessage",
      "qrLink",
      "note",
    ];
    const first = order.find((k) => keys.includes(k));
    if (!first) return;
    window.setTimeout(() => {
      const el = document.getElementById(ids[first] ?? first);
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.focus({ preventScroll: true });
    }, 30);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);
    const parsed = customerSchema.safeParse(selection.withMessage ? customer : { ...customer, cardMessage: "" });
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0] as keyof CustomerInfo | undefined;
        if (k && !next[k]) next[k] = issue.message;
      }
      setErrors(next);
      showFirstError(Object.keys(next));
      return;
    }

    if (parsed.data.deliveryLat === null || parsed.data.deliveryLng === null || !quote) {
      setErrors({ address: "Vui lòng chọn địa chỉ từ danh sách gợi ý trong khu vực TP. Hồ Chí Minh." });
      setSubmitError("Chưa xác định được tọa độ giao hàng. Vui lòng chọn một địa chỉ từ danh sách gợi ý.");
      showFirstError(["address"]);
      return;
    }

    const schedule = validateDeliverySchedule(parsed.data.deliveryDate, parsed.data.deliveryTime);
    if (!schedule.ok) { setErrors({ [schedule.field]: schedule.message }); showFirstError([schedule.field]); return; }
    setSubmitting(true);
    try {
      const result = await placeOrder({
        data: {
          selection,
          customer: parsed.data,
          idempotencyKey: idempotencyKeyRef.current,
        },
      });
      if (!result.ok) { setSubmitError(result.error); return; }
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
        <p className="eyebrow text-olive">STEP 03 · CUSTOMER INFORMATION</p>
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
            placeholder="0912 345 678"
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
          <AddressAutocomplete
            value={customer.address}
            hasCoords={customer.deliveryLat !== null && customer.deliveryLng !== null}
            onTextChange={handleAddressTextChange}
            onSelect={handleAddressSelect}
            error={errors.address}
          />
        </div>

        <div aria-live="polite" className="mt-3 text-xs leading-6 text-muted-foreground">
          {quote ? (
            <p className="text-burgundy">
              Khoảng cách: {formatDistanceKm(quote.distanceKm)} ·{" "}
              {quote.shippingFee === 0 ? "Miễn phí giao hoa (≤ 3,0 km)" : "Phí giao hoa 15.000 VNĐ (> 3,0 km)"}
            </p>
          ) : (
            <p>Chỉ giao trong nội thành TP. Hồ Chí Minh. Phí giao hoa tính theo khoảng cách từ cửa hàng (49 Đinh Tiên Hoàng, Tân Định).</p>
          )}
        </div>
        <DeliverySchedule date={customer.deliveryDate} time={customer.deliveryTime} onDate={(v) => setField("deliveryDate", v)} onTime={(v) => setField("deliveryTime", v)} dateError={errors.deliveryDate} timeError={errors.deliveryTime} />

        {selection.withMessage && (
        <div className="mt-8">
          <div className="flex items-baseline justify-between">
            <label htmlFor="cardMessage" className="eyebrow block text-[0.62rem] text-muted-foreground">
              LỜI NHẮN (miễn phí, không bắt buộc)
            </label>
            <span className="text-xs text-muted-foreground">
              {customer.cardMessage.length}/{PERSONAL_MESSAGE_MAX_LENGTH}
            </span>
          </div>
          <textarea
            id="cardMessage"
            rows={3}
            maxLength={PERSONAL_MESSAGE_MAX_LENGTH}
            value={customer.cardMessage}
            onChange={(e) => setField("cardMessage", e.target.value)}
            aria-invalid={Boolean(errors.cardMessage)}
            placeholder="Viết lời nhắn tối đa 100 ký tự (cửa hàng sẽ kiểm tra chính tả trước khi hoàn thiện)..."
            className="field-bloom resize-none"
          />
          {errors.cardMessage && <p className="mt-2 text-xs text-destructive">{errors.cardMessage}</p>}
          {selection.line !== "card" && (
            <p className="mt-2 text-xs leading-6 text-muted-foreground">
              Lời nhắn sẽ được viết trực tiếp lên hộp/túi. Nếu bạn muốn viết riêng ra một tấm thiệp nhỏ, hãy ghi
              “viết ra thiệp riêng” vào ô Ghi chú đơn hàng bên dưới.
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {MESSAGE_FONT_ORDER.map((fontId: MessageFontId) => (
              <button
                key={fontId}
                type="button"
                onClick={() => setField("messageFont", fontId)}
                className={`border px-3 py-1.5 text-xs transition-colors ${
                  customer.messageFont === fontId
                    ? "border-burgundy bg-burgundy text-ivory"
                    : "border-border bg-card text-ink hover:border-burgundy/60"
                }`}
              >
                {MESSAGE_FONTS[fontId].label}
              </button>
            ))}
          </div>
        </div>
        )}

        {selection.qrMemory && (
          <div className="mt-8">
            <Field
              id="qrLink"
              label="Liên kết QR Memory (http:// hoặc https:// — có thể để trống và ghi chú gửi sau)"
              value={customer.qrLink}
              onChange={(v) => setField("qrLink", v)}
              error={errors.qrLink}
              placeholder="https://..."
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
