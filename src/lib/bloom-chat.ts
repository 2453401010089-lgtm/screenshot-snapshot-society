import {
  CARD_PRICE,
  PACKAGING_PRICES,
  PERSONAL_MESSAGE_MAX_LENGTH,
  QR_MEMORY_PRICE,
  formatVND,
} from "./catalog";

const vnd = (n: number) => formatVND(n).replace(" VNĐ", "đ");
const SG = PACKAGING_PRICES.single;
const SIG = PACKAGING_PRICES.signature;

/** Free, local product guidance; never invent order details or unconfirmed policies. */
export function answerBloomQuestion(question: string): string {
  const q = question
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase();
  if (/\b(bao hanh|doi hang|hoan tien)\b/.test(q))
    return "Chính sách bảo hành và đổi hàng đang được hoàn thiện. Mình chưa thể xác nhận thời hạn hay điều kiện; bạn đừng dựa vào một cam kết chưa được công bố nhé.";
  if (/\b(qr|quet|video|bai hat)\b/.test(q))
    return `QR MEMORY là dịch vụ tùy chọn, cộng ${formatVND(QR_MEMORY_PRICE)} khi bạn chọn. Bạn có thể cung cấp liên kết http/https hoặc ghi chú gửi nội dung sau. Người nhận mở camera, hướng vào mã QR rồi chạm liên kết hiện ra; nội dung cần có quyền truy cập phù hợp.`;
  if (/\b(loi nhan|viet|but trang|thiep rieng)\b/.test(q))
    return `PERSONAL MESSAGE miễn phí, tối đa ${PERSONAL_MESSAGE_MAX_LENGTH} ký tự, viết bằng bút trắng với 3 kiểu chữ hỗ trợ tiếng Việt. BLOOM CARD: lời nhắn được viết lên tấm thiệp riêng của Bloom Card. Các dạng mica: viết trực tiếp lên hộp/túi, hoặc viết riêng ra một tấm thiệp nhỏ đi kèm (bạn ghi chú "viết ra thiệp riêng" khi đặt hàng).`;
  if (/\b(ship|giao|dia chi|gio|van chuyen)\b/.test(q))
    return "Tiệm tại 49 Đinh Tiên Hoàng, phường Tân Định, TP. Hồ Chí Minh. Giao tại địa chỉ được hỗ trợ trong TP.HCM, 08:00–21:00. Khoảng cách đường thẳng từ tiệm ≤3 km: miễn phí; >3 km: 15.000đ/đơn. Phí được xác minh theo địa chỉ, không mặc định miễn phí. Giao trong ngày cần ít nhất 2 giờ chuẩn bị; giờ bạn chọn cần tiệm xác nhận.";
  if (/\b(bao quan|cham soc)\b/.test(q))
    return "Bạn nên đặt hoa nơi khô ráo, tránh nắng trực tiếp, nước và nguồn nhiệt. Lau nhẹ bên ngoài bao bì mica bằng khăn mềm; không xịt nước hay chất tẩy lên hoa.";
  if (/\b(card|thiep)\b/.test(q))
    return `BLOOM CARD có 15 mẫu thiệp hoa thiết kế sẵn, giá ${formatVND(CARD_PRICE)}. Đây là sản phẩm độc lập; màu giấy đi cùng thiết kế, không chọn tách riêng và không tự phối hoa.`;
  if (/\b(single|mot bong|loai hoa)\b/.test(q))
    return `SINGLE BLOOM có 15 mẫu: hoa ly, hồng, tulip, hướng dương và cẩm tú cầu, mỗi loài có 3 kiểu bao bì. Túi mica có quai: ${vnd(SG.bag)}; hộp mica tròn: ${vnd(SG.round)}; hộp mica chữ nhật: ${vnd(SG.rect)}. Bạn mua mẫu hoàn chỉnh, không phối thêm hoa.`;
  if (/\b(signature|phoi|bo hoa)\b/.test(q))
    return `SIGNATURE BLOOM có 15 mẫu phối sẵn. Túi mica có quai: ${vnd(SIG.bag)}; hộp mica tròn: ${vnd(SIG.round)}; hộp mica chữ nhật: ${vnd(SIG.rect)}. Thiết kế khác nhau theo từng bao bì; không tự phối hoa lúc đặt hàng.`;
  if (/\b(tinh yeu|to tinh|lang man)\b/.test(q))
    return "Bạn có thể tham khảo SINGLE BLOOM hoa hồng, hoặc BLOOM CARD BLUSH NOTE cho một lời gửi dịu dàng. Đây là gợi ý từ các mẫu có sẵn, không phải thiết kế riêng; xem ảnh tại COLLECTION trước khi chọn nhé.";
  if (/\b(sinh nhat|chuc mung|thanh tuu)\b/.test(q))
    return "SINGLE BLOOM hoa hướng dương gợi sự lạc quan; BLOOM CARD SUNLIT LETTER có sắc hoa rạng rỡ. Cả hai đều là mẫu hoàn chỉnh có sẵn để bạn tham khảo.";
  if (/\b(cam on|tri an|biet on)\b/.test(q))
    return "Bạn có thể tham khảo SINGLE BLOOM hoa cẩm tú cầu, biểu trưng cho lời cảm ơn chân thành, hoặc BLOOM CARD GREEN SERENADE với sắc trắng và xanh dịu mát.";
  if (/\b(gia|san pham|45|tu van|chon hoa)\b/.test(q))
    return `MADE TO BLOOM có 45 mẫu hoàn chỉnh: 15 BLOOM CARD từ ${vnd(CARD_PRICE)}, 15 SINGLE BLOOM từ ${vnd(SG.bag)}, 15 SIGNATURE BLOOM từ ${vnd(SIG.bag)}. Bạn có thể hỏi về từng dòng, ngân sách hoặc dịp tặng; không có tùy chọn tự phối hoa khi mua.`;
  return "Mình là trợ lý tự động, có thể giải đáp về 45 mẫu hoa, giá, lời nhắn, QR MEMORY, giao hàng và bảo quản. Với yêu cầu ngoài các thông tin này, mình chưa có câu trả lời đã xác minh. Bạn muốn tìm hiểu mục nào?";
}
