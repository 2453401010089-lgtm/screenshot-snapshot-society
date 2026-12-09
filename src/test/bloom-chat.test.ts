import { describe, expect, it } from "vitest";
import { answerBloomQuestion } from "../lib/bloom-chat";
describe("Grounded automatic chat", () => {
  it("offers only 45 complete products, never custom mixing", () => {
    const answer = answerBloomQuestion("Tư vấn chọn hoa");
    expect(answer).toContain("45 mẫu hoàn chỉnh");
    expect(answer).toContain("không có tùy chọn tự phối");
  });
  it("treats Bloom Card as a separate 239000 product", () => {
    const answer = answerBloomQuestion("Bloom Card");
    expect(answer).toContain("239.000");
    expect(answer).toContain("sản phẩm độc lập");
  });
  it("keeps QR optional at 35000", () => {
    const answer = answerBloomQuestion("QR Memory");
    expect(answer).toContain("35.000");
    expect(answer).toContain("tùy chọn");
  });
  it("never promises an unconfirmed warranty", () => {
    expect(answerBloomQuestion("Chính sách bảo hành")).toContain("chưa thể xác nhận");
  });
  it("states verified distance rates and preparation window", () => {
    const answer = answerBloomQuestion("Phí ship");
    expect(answer).toContain("≤3 km: miễn phí");
    expect(answer).toContain(">3 km: 15.000đ");
    expect(answer).toContain("2 giờ");
  });
});
