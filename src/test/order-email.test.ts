import { afterEach, describe, expect, it, vi } from "vitest";

import { computeOrder, DEFAULT_SELECTION } from "@/lib/catalog";
import { sendOrderConfirmation } from "@/lib/order-email.server";
import { EMPTY_CUSTOMER } from "@/lib/order-schema";

const args = () => {
  const summary = computeOrder(DEFAULT_SELECTION);
  return {
    orderCode: "MTB-TEST",
    summary,
    customer: {
      ...EMPTY_CUSTOMER,
      fullName: "Ly <b>",
      email: "khach@example.com",
      phone: "0900000000",
      address: "1 Test",
    },
    subtotal: summary.total,
    shippingFee: 0,
    total: summary.total,
    distanceKm: 1,
  };
};

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env["BREVO_API_KEY"];
});

describe("sendOrderConfirmation", () => {
  it("reports not_configured without an API key", async () => {
    expect(await sendOrderConfirmation(args())).toBe("not_configured");
  });

  it("posts to Brevo, escapes customer text and returns sent", async () => {
    process.env["BREVO_API_KEY"] = "k";
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 201 });
    vi.stubGlobal("fetch", fetchMock);
    expect(await sendOrderConfirmation(args())).toBe("sent");
    const body = JSON.parse(fetchMock.mock.calls[0]![1].body);
    expect(body.to[0].email).toBe("khach@example.com");
    expect(body.htmlContent).toContain("Ly &lt;b&gt;");
    expect(body.htmlContent).toContain("MTB-TEST");
  });

  it("returns failed when Brevo rejects", async () => {
    process.env["BREVO_API_KEY"] = "k";
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 401 }));
    expect(await sendOrderConfirmation(args())).toBe("failed");
  });
});
