/**
 * Well-known places in Ho Chi Minh City (universities, schools, malls, hospitals, landmarks).
 * Typing one of these names offers its full address straight away. Coordinates are approximate
 * and only used to show a sensible delivery fee.
 */
export interface DemoPlace {
  name: string;
  aliases: readonly string[];
  address: string; // street address, ward and district
  lat: number;
  lng: number;
}

const p = (
  name: string,
  aliases: string[],
  address: string,
  lat: number,
  lng: number,
): DemoPlace => ({ name, aliases, address, lat, lng });

export const DEMO_PLACES: readonly DemoPlace[] = [
  // Universities
  p(
    "Trường Đại học Luật TP.HCM",
    ["dh luat", "dai hoc luat", "luat tphcm", "hcmulaw", "uel"],
    "2 Nguyễn Tất Thành, Phường 12, Quận 4",
    10.7667,
    106.7056,
  ),
  p(
    "Trường Đại học Kinh tế TP.HCM (UEH)",
    ["ueh", "dh kinh te", "dai hoc kinh te", "kinh te tphcm"],
    "59C Nguyễn Đình Chiểu, Phường Võ Thị Sáu, Quận 3",
    10.7835,
    106.6934,
  ),
  p(
    "Trường Đại học Bách khoa TP.HCM",
    ["bach khoa", "hcmut", "dh bach khoa", "bk"],
    "268 Lý Thường Kiệt, Phường 14, Quận 10",
    10.7721,
    106.6579,
  ),
  p(
    "Trường Đại học Khoa học Tự nhiên",
    ["khtn", "khoa hoc tu nhien", "hcmus"],
    "227 Nguyễn Văn Cừ, Phường 4, Quận 5",
    10.7627,
    106.6825,
  ),
  p(
    "Trường Đại học Khoa học Xã hội và Nhân văn",
    ["khxh", "ussh", "xa hoi nhan van", "nhan van"],
    "10-12 Đinh Tiên Hoàng, Phường Đa Kao, Quận 1",
    10.7878,
    106.7022,
  ),
  p(
    "Trường Đại học Sư phạm TP.HCM",
    ["su pham", "hcmue", "dh su pham"],
    "280 An Dương Vương, Phường 4, Quận 5",
    10.7597,
    106.6821,
  ),
  p(
    "Trường Đại học Y Dược TP.HCM",
    ["y duoc", "ump", "dh y duoc"],
    "217 Hồng Bàng, Phường 11, Quận 5",
    10.7557,
    106.6636,
  ),
  p(
    "Trường Đại học Mở TP.HCM",
    ["dh mo", "ou", "dai hoc mo"],
    "97 Võ Văn Tần, Phường Võ Thị Sáu, Quận 3",
    10.7817,
    106.6897,
  ),
  p(
    "Trường Đại học Tôn Đức Thắng",
    ["ton duc thang", "tdtu", "tdt"],
    "19 Nguyễn Hữu Thọ, Phường Tân Phong, Quận 7",
    10.7326,
    106.6992,
  ),
  p(
    "Trường Đại học RMIT Việt Nam (Nam Sài Gòn)",
    ["rmit"],
    "702 Nguyễn Văn Linh, Phường Tân Phong, Quận 7",
    10.7297,
    106.6935,
  ),
  p(
    "Trường Đại học Ngân hàng TP.HCM",
    ["ngan hang", "hub", "dh ngan hang"],
    "36 Tôn Thất Đạm, Phường Bến Nghé, Quận 1",
    10.7706,
    106.7062,
  ),
  p(
    "Trường Đại học Văn Lang",
    ["van lang", "vlu"],
    "69/68 Đặng Thùy Trâm, Phường 13, Quận Bình Thạnh",
    10.8279,
    106.6916,
  ),
  p(
    "Trường Đại học Công nghiệp TP.HCM",
    ["iuh", "cong nghiep", "dh cong nghiep"],
    "12 Nguyễn Văn Bảo, Phường 4, Quận Gò Vấp",
    10.8222,
    106.6866,
  ),
  p(
    "Trường Đại học Tài chính – Marketing",
    ["ufm", "tai chinh marketing"],
    "778 Nguyễn Kiệm, Phường 4, Quận Phú Nhuận",
    10.8068,
    106.6793,
  ),
  p(
    "Trường Đại học Hoa Sen",
    ["hoa sen", "hsu"],
    "8 Nguyễn Văn Tráng, Phường Bến Thành, Quận 1",
    10.7704,
    106.6931,
  ),
  p(
    "Trường Đại học Kiến trúc TP.HCM",
    ["kien truc", "uah"],
    "196 Pasteur, Phường Võ Thị Sáu, Quận 3",
    10.787,
    106.6961,
  ),
  p(
    "Trường Đại học Công nghệ Thông tin (UIT)",
    ["uit", "cong nghe thong tin"],
    "Khu phố 6, Phường Linh Trung, TP. Thủ Đức",
    10.87,
    106.803,
  ),
  p(
    "Trường Đại học Quốc tế (ĐHQG-HCM)",
    ["quoc te", "hcmiu", "iu"],
    "Khu phố 6, Phường Linh Trung, TP. Thủ Đức",
    10.8776,
    106.8014,
  ),
  p(
    "Trường Đại học Ngoại thương (Cơ sở 2)",
    ["ngoai thuong", "ftu"],
    "15 D5, Phường 25, Quận Bình Thạnh",
    10.8068,
    106.7117,
  ),
  // High schools
  p(
    "Trường THPT Chuyên Lê Hồng Phong",
    ["le hong phong", "thpt chuyen lhp"],
    "235 Nguyễn Văn Cừ, Phường 4, Quận 5",
    10.7623,
    106.6827,
  ),
  p(
    "Trường THPT Nguyễn Thị Minh Khai",
    ["nguyen thi minh khai thpt", "ntmk"],
    "275 Điện Biên Phủ, Phường Võ Thị Sáu, Quận 3",
    10.7868,
    106.6825,
  ),
  p(
    "Trường Phổ thông Năng khiếu",
    ["nang khieu", "ptnk"],
    "153 Nguyễn Chí Thanh, Phường 9, Quận 5",
    10.7586,
    106.6595,
  ),
  p(
    "Trường THPT Gia Định",
    ["thpt gia dinh"],
    "195/29 Xô Viết Nghệ Tĩnh, Phường 17, Quận Bình Thạnh",
    10.7991,
    106.7099,
  ),
  p(
    "Trường THPT Marie Curie",
    ["marie curie"],
    "159 Nam Kỳ Khởi Nghĩa, Phường Võ Thị Sáu, Quận 3",
    10.7829,
    106.6911,
  ),
  // Shopping centres
  p(
    "Vincom Center Landmark 81",
    ["landmark 81", "landmark", "vincom landmark"],
    "720A Điện Biên Phủ, Phường 22, Quận Bình Thạnh",
    10.7951,
    106.7218,
  ),
  p(
    "Vincom Center Đồng Khởi",
    ["vincom dong khoi", "vincom"],
    "72 Lê Thánh Tôn, Phường Bến Nghé, Quận 1",
    10.7787,
    106.7019,
  ),
  p(
    "Takashimaya Việt Nam (Saigon Centre)",
    ["takashimaya", "saigon centre"],
    "92-94 Nam Kỳ Khởi Nghĩa, Phường Bến Nghé, Quận 1",
    10.7739,
    106.7007,
  ),
  p("Diamond Plaza", ["diamond"], "34 Lê Duẩn, Phường Bến Nghé, Quận 1", 10.7814, 106.6988),
  p(
    "Bitexco Financial Tower",
    ["bitexco"],
    "2 Hải Triều, Phường Bến Nghé, Quận 1",
    10.7716,
    106.7044,
  ),
  p("Chợ Bến Thành", ["cho ben thanh"], "Lê Lợi, Phường Bến Thành, Quận 1", 10.7725, 106.698),
  p("Crescent Mall", ["crescent"], "101 Tôn Dật Tiên, Phường Tân Phú, Quận 7", 10.729, 106.7219),
  p(
    "SC VivoCity",
    ["vivocity", "sc vivo"],
    "1058 Nguyễn Văn Linh, Phường Tân Phong, Quận 7",
    10.73,
    106.706,
  ),
  p(
    "Lotte Mart Quận 7",
    ["lotte mart"],
    "469 Nguyễn Hữu Thọ, Phường Tân Hưng, Quận 7",
    10.736,
    106.702,
  ),
  p(
    "AEON Mall Tân Phú Celadon",
    ["aeon tan phu", "aeon celadon", "aeon"],
    "30 Bờ Bao Tân Thắng, Phường Sơn Kỳ, Quận Tân Phú",
    10.8031,
    106.6182,
  ),
  p(
    "AEON Mall Bình Tân",
    ["aeon binh tan", "aeon"],
    "1 Đường số 17A, Phường Bình Trị Đông B, Quận Bình Tân",
    10.7448,
    106.6112,
  ),
  p(
    "Pandora City",
    ["pandora"],
    "1/1 Trường Chinh, Phường Tây Thạnh, Quận Tân Phú",
    10.7953,
    106.6266,
  ),
  p("Vạn Hạnh Mall", ["van hanh"], "11 Sư Vạn Hạnh, Phường 12, Quận 10", 10.7706, 106.6694),
  p(
    "Gigamall Thủ Đức",
    ["gigamall"],
    "240-242 Phạm Văn Đồng, Phường Hiệp Bình Chánh, TP. Thủ Đức",
    10.8294,
    106.7218,
  ),
  p("Estella Place", ["estella"], "88 Song Hành, Phường An Phú, TP. Thủ Đức", 10.8033, 106.7439),
  p(
    "Vincom Mega Mall Thảo Điền",
    ["mega mall", "thao dien", "vincom thao dien"],
    "159 Xa lộ Hà Nội, Phường Thảo Điền, TP. Thủ Đức",
    10.8046,
    106.7412,
  ),
  // Hospitals
  p(
    "Bệnh viện Chợ Rẫy",
    ["cho ray"],
    "201B Nguyễn Chí Thanh, Phường 12, Quận 5",
    10.7576,
    106.6597,
  ),
  p(
    "Bệnh viện Nhi Đồng 1",
    ["nhi dong 1"],
    "341 Sư Vạn Hạnh, Phường 10, Quận 10",
    10.7676,
    106.6697,
  ),
  p("Bệnh viện Từ Dũ", ["tu du"], "284 Cống Quỳnh, Phường Phạm Ngũ Lão, Quận 1", 10.7677, 106.6893),
  p(
    "Bệnh viện FV",
    ["fv hospital", "benh vien fv"],
    "6 Nguyễn Lương Bằng, Phường Tân Phú, Quận 7",
    10.7287,
    106.7073,
  ),
  // Landmarks and transport
  p(
    "Nhà thờ Đức Bà Sài Gòn",
    ["nha tho duc ba", "duc ba"],
    "01 Công xã Paris, Phường Bến Nghé, Quận 1",
    10.7798,
    106.699,
  ),
  p(
    "Dinh Độc Lập (Dinh Thống Nhất)",
    ["dinh doc lap", "dinh thong nhat"],
    "135 Nam Kỳ Khởi Nghĩa, Phường Bến Thành, Quận 1",
    10.777,
    106.6954,
  ),
  p(
    "Bưu điện Trung tâm Sài Gòn",
    ["buu dien thanh pho", "buu dien"],
    "2 Công xã Paris, Phường Bến Nghé, Quận 1",
    10.7799,
    106.6998,
  ),
  p(
    "Nhà hát Thành phố",
    ["nha hat thanh pho", "opera house"],
    "7 Công Trường Lam Sơn, Phường Bến Nghé, Quận 1",
    10.7766,
    106.7031,
  ),
  p(
    "Thảo Cầm Viên Sài Gòn",
    ["thao cam vien", "zoo"],
    "2 Nguyễn Bỉnh Khiêm, Phường Bến Nghé, Quận 1",
    10.7875,
    106.705,
  ),
  p(
    "Công viên Tao Đàn",
    ["tao dan"],
    "55C Nguyễn Thị Minh Khai, Phường Bến Thành, Quận 1",
    10.7747,
    106.693,
  ),
  p("Công viên Đầm Sen", ["dam sen"], "3 Hòa Bình, Phường 3, Quận 11", 10.7634, 106.6359),
  p(
    "Sân bay Quốc tế Tân Sơn Nhất",
    ["san bay", "tan son nhat", "tsn"],
    "Đường Trường Sơn, Phường 2, Quận Tân Bình",
    10.8188,
    106.652,
  ),
  p(
    "Ga Sài Gòn",
    ["ga sai gon", "ga hoa lua"],
    "1 Nguyễn Thông, Phường 9, Quận 3",
    10.7829,
    106.6772,
  ),
  p(
    "Bến xe Miền Đông",
    ["ben xe mien dong"],
    "292 Đinh Bộ Lĩnh, Phường 26, Quận Bình Thạnh",
    10.8142,
    106.711,
  ),
  p(
    "Bến xe Miền Tây",
    ["ben xe mien tay"],
    "395 Kinh Dương Vương, Phường An Lạc, Quận Bình Tân",
    10.7416,
    106.635,
  ),
];

const strip = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Places whose name or nickname starts with / contains what was typed (prefix matches first). */
export function searchDemoPlaces(query: string, limit = 5): DemoPlace[] {
  const q = strip(query);
  if (q.length < 3 || /^\d/.test(q)) return [];
  const starts: DemoPlace[] = [];
  const contains: DemoPlace[] = [];
  for (const place of DEMO_PLACES) {
    const keys = [strip(place.name), ...place.aliases.map(strip)];
    if (keys.some((k) => k.startsWith(q))) starts.push(place);
    else if (keys.some((k) => k.includes(q))) contains.push(place);
  }
  return [...starts, ...contains].slice(0, limit);
}
