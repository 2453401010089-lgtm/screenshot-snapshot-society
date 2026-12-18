import type { AddressSuggestion } from "./address-search";
import { isOuterDistrictLabel } from "./delivery";
import { searchDemoPlaces } from "./demo-places";

/**
 * Instant, offline address suggestions for the checkout (no map service needed).
 * Wards are real ward names per district; coordinates are the district centre, used only to
 * show a sensible delivery fee (free within 3 km of the shop, otherwise 15.000đ).
 */
interface District {
  label: string;
  lat: number;
  lng: number;
  wards: readonly string[];
}

const numbered = (n: number) => Array.from({ length: n }, (_, i) => `Phường ${i + 1}`);

const DISTRICTS: Record<string, District> = {
  q1: {
    label: "Quận 1",
    lat: 10.7769,
    lng: 106.7009,
    wards: [
      "Phường Tân Định",
      "Phường Đa Kao",
      "Phường Bến Nghé",
      "Phường Bến Thành",
      "Phường Phạm Ngũ Lão",
      "Phường Nguyễn Thái Bình",
    ],
  },
  q3: {
    label: "Quận 3",
    lat: 10.7829,
    lng: 106.6862,
    wards: ["Phường Võ Thị Sáu", "Phường 1", "Phường 2", "Phường 3", "Phường 4", "Phường 5"],
  },
  q4: {
    label: "Quận 4",
    lat: 10.7578,
    lng: 106.7013,
    wards: ["Phường 1", "Phường 2", "Phường 3", "Phường 4", "Phường 6", "Phường 8"],
  },
  q5: {
    label: "Quận 5",
    lat: 10.754,
    lng: 106.6634,
    wards: ["Phường 1", "Phường 2", "Phường 4", "Phường 7", "Phường 9", "Phường 11"],
  },
  q6: {
    label: "Quận 6",
    lat: 10.7466,
    lng: 106.6352,
    wards: ["Phường 1", "Phường 2", "Phường 5", "Phường 7", "Phường 10", "Phường 12"],
  },
  q7: {
    label: "Quận 7",
    lat: 10.7324,
    lng: 106.7218,
    wards: [
      "Phường Tân Phong",
      "Phường Tân Phú",
      "Phường Phú Mỹ",
      "Phường Phú Thuận",
      "Phường Tân Quy",
      "Phường Bình Thuận",
    ],
  },
  q8: {
    label: "Quận 8",
    lat: 10.7243,
    lng: 106.6286,
    wards: ["Phường 1", "Phường 4", "Phường 5", "Phường 9", "Phường 11", "Phường 14"],
  },
  q10: {
    label: "Quận 10",
    lat: 10.7679,
    lng: 106.6667,
    wards: ["Phường 1", "Phường 2", "Phường 4", "Phường 6", "Phường 9", "Phường 12"],
  },
  q11: {
    label: "Quận 11",
    lat: 10.7629,
    lng: 106.65,
    wards: ["Phường 1", "Phường 3", "Phường 5", "Phường 8", "Phường 10", "Phường 14"],
  },
  q12: {
    label: "Quận 12",
    lat: 10.8672,
    lng: 106.6414,
    wards: [
      "Phường Tân Thới Hiệp",
      "Phường Thạnh Xuân",
      "Phường Hiệp Thành",
      "Phường An Phú Đông",
      "Phường Đông Hưng Thuận",
      "Phường Trung Mỹ Tây",
    ],
  },
  binhthanh: {
    label: "Quận Bình Thạnh",
    lat: 10.8105,
    lng: 106.7091,
    wards: ["Phường 1", "Phường 2", "Phường 3", "Phường 11", "Phường 14", "Phường 22", "Phường 25"],
  },
  phunhuan: {
    label: "Quận Phú Nhuận",
    lat: 10.8003,
    lng: 106.6803,
    wards: ["Phường 1", "Phường 2", "Phường 7", "Phường 8", "Phường 9", "Phường 15"],
  },
  tanbinh: {
    label: "Quận Tân Bình",
    lat: 10.8014,
    lng: 106.6525,
    wards: ["Phường 1", "Phường 2", "Phường 4", "Phường 6", "Phường 8", "Phường 12"],
  },
  tanphu: {
    label: "Quận Tân Phú",
    lat: 10.7906,
    lng: 106.628,
    wards: [
      "Phường Tân Sơn Nhì",
      "Phường Tây Thạnh",
      "Phường Sơn Kỳ",
      "Phường Phú Thọ Hòa",
      "Phường Hiệp Tân",
      "Phường Hòa Thạnh",
    ],
  },
  govap: {
    label: "Quận Gò Vấp",
    lat: 10.8386,
    lng: 106.6652,
    wards: numbered(17).filter((_, i) => [0, 2, 4, 6, 8, 10, 14].includes(i)),
  },
  binhtan: {
    label: "Quận Bình Tân",
    lat: 10.7653,
    lng: 106.6038,
    wards: [
      "Phường An Lạc",
      "Phường Bình Trị Đông",
      "Phường Tân Tạo",
      "Phường Bình Hưng Hòa",
      "Phường Bình Trị Đông A",
      "Phường An Lạc A",
    ],
  },
  hocmon: {
    label: "Huyện Hóc Môn",
    lat: 10.8887,
    lng: 106.5944,
    wards: [
      "Thị trấn Hóc Môn",
      "Xã Đông Thạnh",
      "Xã Tân Hiệp",
      "Xã Tân Xuân",
      "Xã Tân Thới Nhì",
      "Xã Bà Điểm",
      "Xã Xuân Thới Sơn",
      "Xã Xuân Thới Thượng",
      "Xã Xuân Thới Đông",
      "Xã Thới Tam Thôn",
      "Xã Nhị Bình",
      "Xã Trung Chánh",
    ],
  },
  cuchi: {
    label: "Huyện Củ Chi",
    lat: 10.9733,
    lng: 106.4934,
    wards: [
      "Thị trấn Củ Chi",
      "Xã Tân An Hội",
      "Xã Phước Thạnh",
      "Xã Tân Thông Hội",
      "Xã Phú Hòa Đông",
      "Xã Trung An",
      "Xã Bình Mỹ",
    ],
  },
  nhabe: {
    label: "Huyện Nhà Bè",
    lat: 10.6955,
    lng: 106.7366,
    wards: [
      "Thị trấn Nhà Bè",
      "Xã Phú Xuân",
      "Xã Phước Kiển",
      "Xã Hiệp Phước",
      "Xã Long Thới",
      "Xã Nhơn Đức",
    ],
  },
  binhchanh: {
    label: "Huyện Bình Chánh",
    lat: 10.687,
    lng: 106.5937,
    wards: [
      "Thị trấn Tân Túc",
      "Xã Vĩnh Lộc A",
      "Xã Vĩnh Lộc B",
      "Xã Bình Hưng",
      "Xã Phạm Văn Hai",
      "Xã Lê Minh Xuân",
      "Xã Tân Kiên",
    ],
  },
  cangio: {
    label: "Huyện Cần Giờ",
    lat: 10.4113,
    lng: 106.9546,
    wards: ["Thị trấn Cần Thạnh", "Xã Bình Khánh", "Xã An Thới Đông", "Xã Long Hòa", "Xã Thạnh An"],
  },
  thuduc: {
    label: "TP. Thủ Đức",
    lat: 10.8494,
    lng: 106.7537,
    wards: [
      "Phường Hiệp Bình Chánh",
      "Phường Hiệp Bình Phước",
      "Phường Linh Chiểu",
      "Phường Linh Tây",
      "Phường Bình Thọ",
      "Phường Thảo Điền",
    ],
  },
};

const stripMarks = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase();

// [pattern on accent-free lowercase text, district key]
const DISTRICT_PATTERNS: Array<[RegExp, string]> = [
  [/\b(?:quan\s*|q\.?\s*)?thu\s*duc\b|\btp\.?\s*thu\s*duc\b/, "thuduc"],
  [/\b(?:quan\s*)?binh\s*thanh\b/, "binhthanh"],
  [/\b(?:quan\s*)?phu\s*nhuan\b/, "phunhuan"],
  [/\b(?:quan\s*)?tan\s*binh\b/, "tanbinh"],
  [/\b(?:quan\s*)?tan\s*phu\b/, "tanphu"],
  [/\b(?:quan\s*)?go\s*vap\b/, "govap"],
  [/\b(?:quan\s*)?binh\s*tan\b/, "binhtan"],
  [/\b(?:huyen\s*)?hoc\s*mon\b/, "hocmon"],
  [/\b(?:huyen\s*)?cu\s*chi\b/, "cuchi"],
  [/\b(?:huyen\s*)?nha\s*be\b/, "nhabe"],
  [/(?<!hiep\s)\b(?:huyen\s*)?binh\s*chanh\b/, "binhchanh"],
  [/\b(?:huyen\s*)?can\s*gio\b/, "cangio"],
];

const OUTER = ["hocmon", "cuchi", "nhabe", "binhchanh", "cangio"] as const;
const wardCore = (ward: string) => stripMarks(ward.replace(/^(?:Thị trấn|Xã|Phường)\s+/, ""));

/** Finds a commune/town of a district inside typed text; returns it with the text left over. */
function extractWard(text: string, district: District): { ward: string; rest: string } | null {
  const plain = stripMarks(text);
  for (const ward of district.wards) {
    const core = wardCore(ward);
    const m = new RegExp(`(?:\\b(?:xa|thi tran|phuong|p\\.?)\\s*)?\\b${core}\\b`).exec(plain);
    if (m) {
      const rest = `${text.slice(0, m.index)} ${text.slice(m.index + m[0].length)}`;
      return {
        ward,
        rest: rest
          .replace(/\s+/g, " ")
          .replace(/[,\s]+$/, "")
          .trim(),
      };
    }
  }
  return null;
}

function findDistrict(
  text: string,
): { key: string; start: number; end: number; byWard?: boolean } | null {
  const plain = stripMarks(text);
  for (const [pattern, key] of DISTRICT_PATTERNS) {
    const m = pattern.exec(plain);
    if (m) return { key, start: m.index, end: m.index + m[0].length };
  }
  const num = /\b(?:quan\s*|q\.?\s*)(\d{1,2})\b/.exec(plain);
  if (num) {
    const n = Number(num[1]);
    const key = n === 2 || n === 9 ? "thuduc" : `q${n}`;
    if (DISTRICTS[key]) return { key, start: num.index, end: num.index + num[0].length };
  }
  // Only a commune of an outer district was typed ("... Đông Thạnh"): that tells us the district.
  for (const key of OUTER) {
    const district = DISTRICTS[key] as District;
    for (const ward of district.wards) {
      const m = new RegExp(`\\b${wardCore(ward)}\\b`).exec(plain);
      if (m) return { key, start: m.index, end: m.index, byWard: true };
    }
  }
  return null;
}

/** Tidy capitalisation: "123 quốc lộ 13" -> "123 Quốc Lộ 13", "12/3a" -> "12/3A", "tp" -> "TP.". */
function tidy(text: string): string {
  return text
    .replace(/\bq\.?\s*(\d{1,2})\b/gi, "Quận $1")
    .replace(/\s+/g, " ")
    .replace(/\s*,\s*/g, ", ")
    .replace(/,\s*$/, "")
    .trim()
    .split(" ")
    .map((word) => {
      const lower = word.toLocaleLowerCase("vi");
      if (/^tp\.?,?$/.test(lower)) return lower.endsWith(",") ? "TP.," : "TP.";
      if (/^(?:tphcm|hcm)\.?,?$/.test(lower))
        return "TP. Hồ Chí Minh" + (lower.endsWith(",") ? "," : "");
      if (/^\d/.test(lower)) return lower.toUpperCase();
      return lower.charAt(0).toLocaleUpperCase("vi") + lower.slice(1);
    })
    .join(" ");
}

/** Well-known streets, used to "predict" what the customer is typing, like a ride-hailing app. */
const STREETS: ReadonlyArray<readonly [string, ReadonlyArray<string>]> = [
  ["Đinh Tiên Hoàng", ["q1", "binhthanh"]],
  ["Nguyễn Huệ", ["q1"]],
  ["Lê Lợi", ["q1"]],
  ["Đồng Khởi", ["q1"]],
  ["Nguyễn Thị Minh Khai", ["q1", "q3"]],
  ["Điện Biên Phủ", ["binhthanh", "q3"]],
  ["Võ Văn Tần", ["q3"]],
  ["Cách Mạng Tháng 8", ["q3", "q10", "tanbinh"]],
  ["Nam Kỳ Khởi Nghĩa", ["q3", "q1"]],
  ["Hai Bà Trưng", ["q1", "q3"]],
  ["Lý Tự Trọng", ["q1"]],
  ["Pasteur", ["q1", "q3"]],
  ["Trần Hưng Đạo", ["q1", "q5"]],
  ["Nguyễn Trãi", ["q5", "q1"]],
  ["An Dương Vương", ["q5", "q6"]],
  ["Hùng Vương", ["q5", "q10"]],
  ["Lê Văn Sỹ", ["q3", "phunhuan", "tanbinh"]],
  ["Phan Xích Long", ["phunhuan"]],
  ["Hoàng Văn Thụ", ["phunhuan", "tanbinh"]],
  ["Cộng Hòa", ["tanbinh"]],
  ["Trường Chinh", ["tanbinh", "q12", "tanphu"]],
  ["Quang Trung", ["govap", "q12"]],
  ["Phạm Văn Đồng", ["govap", "binhthanh", "thuduc"]],
  ["Nguyễn Văn Linh", ["q7"]],
  ["Nguyễn Thị Thập", ["q7"]],
  ["Huỳnh Tấn Phát", ["q7"]],
  ["Lê Văn Lương", ["q7"]],
  ["Võ Văn Kiệt", ["q1", "q5", "q6", "q8"]],
  ["Xô Viết Nghệ Tĩnh", ["binhthanh"]],
  ["Bạch Đằng", ["binhthanh", "tanbinh"]],
  ["Nơ Trang Long", ["binhthanh"]],
  ["Quốc Lộ 13", ["thuduc", "binhthanh"]],
  ["Quốc Lộ 1A", ["thuduc", "q12", "binhtan"]],
  ["Võ Nguyên Giáp", ["thuduc"]],
  ["Xa Lộ Hà Nội", ["thuduc"]],
  ["Kha Vạn Cân", ["thuduc"]],
  ["Lê Văn Việt", ["thuduc"]],
  ["Nguyễn Duy Trinh", ["thuduc"]],
  ["Tôn Đản", ["q4"]],
  ["Nguyễn Tất Thành", ["q4"]],
  ["Lý Thái Tổ", ["q10", "q3"]],
  ["3 Tháng 2", ["q10", "q11"]],
  ["Lạc Long Quân", ["q11", "tanbinh"]],
  ["Âu Cơ", ["tanbinh", "tanphu"]],
  ["Lũy Bán Bích", ["tanphu"]],
  ["Tân Kỳ Tân Quý", ["tanphu", "binhtan"]],
  ["Kinh Dương Vương", ["binhtan", "q6"]],
  ["Nguyễn Oanh", ["govap"]],
  ["Phan Văn Trị", ["govap", "binhthanh"]],
  ["Lê Quang Định", ["binhthanh", "govap"]],
  ["Nguyễn Xí", ["binhthanh"]],
  ["Lê Đức Thọ", ["govap"]],
  ["Tô Ký", ["q12"]],
  ["Hà Huy Giáp", ["q12"]],
];

/** More streets (name, districts where it runs). Merged with STREETS without duplicates. */
const MORE_STREETS: ReadonlyArray<readonly [string, ReadonlyArray<string>]> = [
  ["Lê Thánh Tôn", ["q1"]],
  ["Hàm Nghi", ["q1"]],
  ["Nguyễn Du", ["q1"]],
  ["Mạc Thị Bưởi", ["q1"]],
  ["Ngô Đức Kế", ["q1"]],
  ["Tôn Đức Thắng", ["q1"]],
  ["Nguyễn Thái Học", ["q1"]],
  ["Cống Quỳnh", ["q1"]],
  ["Phạm Ngũ Lão", ["q1", "govap"]],
  ["Đề Thám", ["q1"]],
  ["Bùi Viện", ["q1"]],
  ["Calmette", ["q1"]],
  ["Võ Thị Sáu", ["q1", "q3"]],
  ["Trần Quang Khải", ["q1"]],
  ["Nguyễn Đình Chiểu", ["q1", "q3"]],
  ["Mạc Đĩnh Chi", ["q1"]],
  ["Nam Quốc Cang", ["q1"]],
  ["Phạm Hồng Thái", ["q1"]],
  ["Yersin", ["q1"]],
  ["Cô Giang", ["q1"]],
  ["Cô Bắc", ["q1"]],
  ["Lê Duẩn", ["q1"]],
  ["Tôn Thất Tùng", ["q1"]],
  ["Nguyễn Công Trứ", ["q1"]],
  ["Lê Thị Hồng Gấm", ["q1"]],
  ["Huỳnh Thúc Kháng", ["q1"]],
  ["Nguyễn Cư Trinh", ["q1"]],
  ["Nguyễn Trung Ngạn", ["q1"]],
  ["Lê Lai", ["q1"]],
  ["Thủ Khoa Huân", ["q1"]],
  ["Nguyễn Siêu", ["q1"]],
  ["Nguyễn Văn Tráng", ["q1"]],
  ["Phó Đức Chính", ["q1"]],
  ["Nguyễn Thị Nghĩa", ["q1"]],
  ["Tôn Thất Thiệp", ["q1"]],
  ["Chu Mạnh Trinh", ["q1"]],
  ["Nguyễn Bỉnh Khiêm", ["q1"]],
  ["Nguyễn Phi Khanh", ["q1"]],
  ["Lý Văn Phức", ["q1"]],
  ["Nguyễn Hữu Cầu", ["q1"]],
  ["Trần Nhật Duật", ["q1"]],
  ["Đinh Công Tráng", ["q1"]],
  ["Sương Nguyệt Ánh", ["q1"]],
  ["Trương Hán Siêu", ["q1"]],
  ["Mai Thị Lựu", ["q1"]],
  ["Lý Chính Thắng", ["q3"]],
  ["Trần Quốc Thảo", ["q3"]],
  ["Nguyễn Thiện Thuật", ["q3"]],
  ["Bà Huyện Thanh Quan", ["q3"]],
  ["Nguyễn Thông", ["q3"]],
  ["Trương Định", ["q3"]],
  ["Lê Quý Đôn", ["q3"]],
  ["Nguyễn Gia Thiều", ["q3"]],
  ["Kỳ Đồng", ["q3"]],
  ["Tú Xương", ["q3"]],
  ["Hồ Xuân Hương", ["q3"]],
  ["Trần Cao Vân", ["q3"]],
  ["Lê Ngô Cát", ["q3"]],
  ["Cao Thắng", ["q3", "q10"]],
  ["Nguyễn Văn Mai", ["q3"]],
  ["Trần Quang Diệu", ["q3"]],
  ["Rạch Bùng Binh", ["q3"]],
  ["Nguyễn Thượng Hiền", ["q3"]],
  ["Bàn Cờ", ["q3"]],
  ["Huỳnh Tịnh Của", ["q3"]],
  ["Nguyễn Hiền", ["q3"]],
  ["Phạm Đình Toái", ["q3"]],
  ["Phạm Ngọc Thạch", ["q3", "q1"]],
  ["Ngô Thời Nhiệm", ["q3"]],
  ["Trần Văn Đang", ["q3"]],
  ["Nguyễn Phúc Nguyên", ["q3"]],
  ["Hoàng Diệu", ["q4"]],
  ["Đoàn Văn Bơ", ["q4"]],
  ["Khánh Hội", ["q4"]],
  ["Vĩnh Hội", ["q4"]],
  ["Bến Vân Đồn", ["q4"]],
  ["Nguyễn Khoái", ["q4"]],
  ["Xóm Chiếu", ["q4"]],
  ["Đoàn Như Hài", ["q4"]],
  ["Tôn Thất Thuyết", ["q4"]],
  ["Lê Quốc Hưng", ["q4"]],
  ["Nguyễn Hữu Hào", ["q4"]],
  ["Vĩnh Khánh", ["q4"]],
  ["Nguyễn Trường Tộ", ["q4"]],
  ["Đinh Lễ", ["q4"]],
  ["Nguyễn Văn Cừ", ["q5"]],
  ["Châu Văn Liêm", ["q5"]],
  ["Lương Nhữ Học", ["q5"]],
  ["Đào Duy Từ", ["q5", "q10"]],
  ["Nguyễn Tri Phương", ["q5", "q10"]],
  ["Trần Phú", ["q5"]],
  ["Hải Thượng Lãn Ông", ["q5"]],
  ["Phù Đổng Thiên Vương", ["q5"]],
  ["Ngô Quyền", ["q5", "q10"]],
  ["Tản Đà", ["q5"]],
  ["Trần Bình Trọng", ["q5"]],
  ["Nguyễn Thị Nhỏ", ["q5", "q11"]],
  ["Thuận Kiều", ["q5"]],
  ["Nguyễn Chí Thanh", ["q5", "q10"]],
  ["Gia Phú", ["q5"]],
  ["Mạc Cửu", ["q5"]],
  ["Phan Văn Trị", ["q5", "govap", "binhthanh"]],
  ["Học Lạc", ["q5"]],
  ["Hồng Bàng", ["q5", "q6"]],
  ["Triệu Quang Phục", ["q5"]],
  ["Nguyễn Biểu", ["q5"]],
  ["Lý Thường Kiệt", ["q5", "q10"]],
  ["Ngô Nhân Tịnh", ["q5"]],
  ["Võ Trường Toản", ["q5"]],
  ["Tôn Thất Hiệp", ["q5", "q11"]],
  ["Bùi Hữu Nghĩa", ["q5"]],
  ["Hậu Giang", ["q6"]],
  ["Minh Phụng", ["q6", "q11"]],
  ["Bình Tiên", ["q6"]],
  ["Phạm Văn Chí", ["q6"]],
  ["Lê Quang Sung", ["q6"]],
  ["Bà Hom", ["q6", "binhtan"]],
  ["Nguyễn Văn Luông", ["q6"]],
  ["Tháp Mười", ["q6"]],
  ["Bãi Sậy", ["q6"]],
  ["Lê Tấn Kế", ["q6"]],
  ["Bình Phú", ["q6"]],
  ["Cao Văn Lầu", ["q6"]],
  ["Lê Văn Quới", ["q6", "binhtan"]],
  ["Phan Văn Khỏe", ["q6"]],
  ["Mai Xuân Thưởng", ["q6"]],
  ["Phạm Đình Hổ", ["q6"]],
  ["Vạn Tượng", ["q6"]],
  ["Trần Trung Lập", ["q6"]],
  ["Lý Chiêu Hoàng", ["q6"]],
  ["Bà Lài", ["q6"]],
  ["Phạm Hữu Lầu", ["q7"]],
  ["Nguyễn Lương Bằng", ["q7"]],
  ["Lâm Văn Bền", ["q7"]],
  ["Tân Mỹ", ["q7"]],
  ["Đào Trí", ["q7"]],
  ["Trần Xuân Soạn", ["q7"]],
  ["Nguyễn Hữu Thọ", ["q7", "nhabe"]],
  ["Lý Phục Man", ["q7"]],
  ["Hoàng Quốc Việt", ["q7"]],
  ["Bùi Văn Ba", ["q7"]],
  ["Mai Văn Vĩnh", ["q7"]],
  ["Phú Thuận", ["q7"]],
  ["Nguyễn Văn Quỳ", ["q7"]],
  ["Tôn Dật Tiên", ["q7"]],
  ["Nguyễn Đức Cảnh", ["q7"]],
  ["Hoàng Văn Thái", ["q7"]],
  ["Phan Huy Thực", ["q7"]],
  ["Gò Ô Môi", ["q7"]],
  ["Trần Trọng Cung", ["q7"]],
  ["Đặng Đại Độ", ["q7"]],
  ["Phạm Thế Hiển", ["q8"]],
  ["Dương Bá Trạc", ["q8"]],
  ["Âu Dương Lân", ["q8"]],
  ["Tạ Quang Bửu", ["q8"]],
  ["Bình Đông", ["q8"]],
  ["Quốc Lộ 50", ["q8", "binhchanh"]],
  ["Phạm Hùng", ["q8", "binhchanh"]],
  ["Cao Lỗ", ["q8"]],
  ["Tùng Thiện Vương", ["q8"]],
  ["Nguyễn Duy", ["q8"]],
  ["Hưng Phú", ["q8"]],
  ["Tuy Lý Vương", ["q8"]],
  ["Liên Tỉnh 5", ["q8"]],
  ["Ba Đình", ["q8"]],
  ["Hoàng Ngân", ["q8"]],
  ["Đặng Chất", ["q8"]],
  ["Hồ Học Lãm", ["q8", "binhtan"]],
  ["Lưu Hữu Phước", ["q8"]],
  ["Bùi Minh Trực", ["q8"]],
  ["Phú Định", ["q8"]],
  ["Mễ Cốc", ["q8"]],
  ["Ngô Sĩ Liên", ["q8"]],
  ["Rạch Ông", ["q8"]],
  ["Sư Vạn Hạnh", ["q10"]],
  ["Thành Thái", ["q10"]],
  ["Lê Hồng Phong", ["q10"]],
  ["Ngô Gia Tự", ["q10"]],
  ["Tô Hiến Thành", ["q10"]],
  ["Nguyễn Duy Dương", ["q10"]],
  ["Bà Hạt", ["q10"]],
  ["Hồ Thị Kỷ", ["q10"]],
  ["Nhật Tảo", ["q10"]],
  ["Vĩnh Viễn", ["q10"]],
  ["Hòa Hảo", ["q10"]],
  ["Nguyễn Giản Thanh", ["q10"]],
  ["Trần Nhân Tôn", ["q10"]],
  ["Đồng Nai", ["q10"]],
  ["Nguyễn Kim", ["q10"]],
  ["Tân Phước", ["q10"]],
  ["Nguyễn Lâm", ["q10"]],
  ["Bắc Hải", ["q10", "tanbinh"]],
  ["Thiên Phước", ["q10", "tanbinh"]],
  ["Tam Đảo", ["q10"]],
  ["Hưng Long", ["q10"]],
  ["Trần Minh Quyền", ["q10"]],
  ["Nguyễn Tiểu La", ["q10"]],
  ["Lê Đại Hành", ["q10", "q11"]],
  ["Lãnh Binh Thăng", ["q11"]],
  ["Tống Văn Trân", ["q11"]],
  ["Hòa Bình", ["q11", "tanphu"]],
  ["Bình Thới", ["q11"]],
  ["Dương Đình Nghệ", ["q11"]],
  ["Hàn Hải Nguyên", ["q11"]],
  ["Ông Ích Khiêm", ["q11"]],
  ["Phó Cơ Điều", ["q11"]],
  ["Nguyễn Văn Phú", ["q11"]],
  ["Lữ Gia", ["q11"]],
  ["Lê Thị Bạch Cát", ["q11"]],
  ["Nguyễn Ảnh Thủ", ["q12", "hocmon"]],
  ["Tô Ký", ["q12", "hocmon"]],
  ["Hà Huy Giáp", ["q12"]],
  ["Lê Văn Khương", ["q12"]],
  ["Tân Chánh Hiệp 10", ["q12"]],
  ["Quốc Lộ 22", ["q12", "hocmon", "cuchi"]],
  ["Phan Văn Hớn", ["q12", "binhchanh"]],
  ["Lê Thị Riêng", ["q12"]],
  ["Nguyễn Văn Quá", ["q12"]],
  ["Thạnh Lộc 19", ["q12"]],
  ["Vườn Lài", ["q12", "tanphu"]],
  ["Đông Hưng Thuận 2", ["q12"]],
  ["Song Hành", ["q12", "hocmon", "thuduc"]],
  ["Dương Thị Mười", ["q12"]],
  ["Hiệp Thành 13", ["q12"]],
  ["Tô Ngọc Vân", ["q12", "thuduc"]],
  ["Thới An 32", ["q12"]],
  ["Nguyễn Văn Khối", ["q12", "govap"]],
  ["Tân Thới Hiệp 21", ["q12"]],
  ["An Phú Đông 3", ["q12"]],
  ["Nguyễn Thị Búp", ["q12"]],
  ["Thạnh Xuân 13", ["q12"]],
  ["Nguyễn Thị Đặng", ["q12"]],
  ["Trung Mỹ Tây 13", ["q12"]],
  ["Tân Thới Nhất 8", ["q12"]],
  ["Hà Đặc", ["q12"]],
  ["Đặng Thúc Vịnh", ["q12", "hocmon"]],
  ["Bùi Văn Ngữ", ["q12"]],
  ["Tỉnh Lộ 43", ["q12", "thuduc"]],
  ["Nguyễn Kiệm", ["govap", "phunhuan"]],
  ["Nguyễn Oanh", ["govap"]],
  ["Lê Đức Thọ", ["govap"]],
  ["Phạm Văn Chiêu", ["govap"]],
  ["Thống Nhất", ["govap"]],
  ["Nguyễn Văn Nghi", ["govap"]],
  ["Lê Quang Định", ["govap", "binhthanh"]],
  ["Dương Quảng Hàm", ["govap"]],
  ["Nguyễn Thái Sơn", ["govap", "tanbinh"]],
  ["Cây Trâm", ["govap"]],
  ["Lê Văn Thọ", ["govap"]],
  ["Hạnh Thông", ["govap"]],
  ["Huỳnh Khương An", ["govap"]],
  ["Nguyễn Duy Cung", ["govap"]],
  ["Lê Hoàng Phái", ["govap"]],
  ["Phan Huy Ích", ["govap"]],
  ["Phạm Huy Thông", ["govap"]],
  ["Nguyễn Văn Lượng", ["govap"]],
  ["Thích Quảng Đức", ["govap", "phunhuan"]],
  ["Trương Minh Giảng", ["govap"]],
  ["Thiên Hộ Dương", ["govap"]],
  ["Nguyễn Bặc", ["govap", "tanbinh"]],
  ["Nguyễn Xí", ["binhthanh"]],
  ["Phan Văn Hân", ["binhthanh"]],
  ["Phan Đăng Lưu", ["binhthanh", "phunhuan"]],
  ["Bùi Đình Túy", ["binhthanh"]],
  ["Vũ Tùng", ["binhthanh"]],
  ["Nguyễn Hữu Cảnh", ["binhthanh"]],
  ["Nguyễn Văn Đậu", ["binhthanh"]],
  ["Ung Văn Khiêm", ["binhthanh"]],
  ["Chu Văn An", ["binhthanh"]],
  ["Lê Văn Duyệt", ["binhthanh"]],
  ["Phạm Viết Chánh", ["binhthanh"]],
  ["Nguyễn Cửu Vân", ["binhthanh"]],
  ["Nguyễn Gia Trí", ["binhthanh"]],
  ["Đinh Bộ Lĩnh", ["binhthanh"]],
  ["Bình Quới", ["binhthanh"]],
  ["Thanh Đa", ["binhthanh"]],
  ["Vạn Kiếp", ["binhthanh"]],
  ["Phan Chu Trinh", ["binhthanh"]],
  ["Nguyễn Huy Lượng", ["binhthanh"]],
  ["Trần Quý Cáp", ["binhthanh"]],
  ["Đặng Thùy Trâm", ["binhthanh"]],
  ["Văn Thánh", ["binhthanh"]],
  ["Nguyễn Văn Thương", ["binhthanh"]],
  ["Nguyễn Văn Trỗi", ["phunhuan"]],
  ["Phan Đình Phùng", ["phunhuan"]],
  ["Trần Huy Liệu", ["phunhuan"]],
  ["Hồ Văn Huê", ["phunhuan"]],
  ["Đào Duy Anh", ["phunhuan"]],
  ["Huỳnh Văn Bánh", ["phunhuan"]],
  ["Nguyễn Trọng Tuyển", ["phunhuan", "tanbinh"]],
  ["Trường Sa", ["phunhuan", "binhthanh"]],
  ["Hoàng Minh Giám", ["phunhuan"]],
  ["Nguyễn Đình Chính", ["phunhuan"]],
  ["Mai Văn Ngọc", ["phunhuan"]],
  ["Hoa Lan", ["phunhuan"]],
  ["Hoa Cúc", ["phunhuan"]],
  ["Hoa Sứ", ["phunhuan"]],
  ["Hoa Hồng", ["phunhuan"]],
  ["Nguyễn Thị Huỳnh", ["phunhuan"]],
  ["Đặng Văn Ngữ", ["phunhuan"]],
  ["Nguyễn Công Hoan", ["phunhuan"]],
  ["Đặng Thai Mai", ["phunhuan"]],
  ["Phạm Văn Hai", ["phunhuan", "tanbinh", "binhchanh"]],
  ["Lê Tự Tài", ["phunhuan"]],
  ["Trương Quốc Dung", ["phunhuan"]],
  ["Phạm Văn Bạch", ["tanbinh"]],
  ["Út Tịch", ["tanbinh"]],
  ["Trường Sơn", ["tanbinh"]],
  ["Hồng Hà", ["tanbinh"]],
  ["Nguyễn Hồng Đào", ["tanbinh"]],
  ["Bàu Cát", ["tanbinh"]],
  ["Đồng Đen", ["tanbinh"]],
  ["Ba Vân", ["tanbinh"]],
  ["Nguyễn Minh Hoàng", ["tanbinh"]],
  ["Bành Văn Trân", ["tanbinh"]],
  ["Lê Trung Nghĩa", ["tanbinh"]],
  ["Hoàng Việt", ["tanbinh"]],
  ["Thăng Long", ["tanbinh"]],
  ["Tân Sơn", ["tanbinh"]],
  ["Tân Canh", ["tanbinh"]],
  ["Hoàng Bật Đạt", ["tanbinh"]],
  ["Phạm Phú Thứ", ["tanbinh"]],
  ["Nguyễn Thái Bình", ["tanbinh"]],
  ["Lê Bình", ["tanbinh"]],
  ["Nguyễn Văn Vĩnh", ["tanbinh"]],
  ["Nguyễn Đình Khơi", ["tanbinh"]],
  ["Tân Hải", ["tanbinh"]],
  ["Cửu Long", ["tanbinh"]],
  ["Nguyễn Cảnh Dị", ["tanbinh"]],
  ["Phan Thúc Duyện", ["tanbinh"]],
  ["Bình Giã", ["tanbinh"]],
  ["Nghĩa Hòa", ["tanbinh"]],
  ["Xuân Hồng", ["tanbinh"]],
  ["Văn Chung", ["tanbinh"]],
  ["Nguyễn Sỹ Sách", ["tanbinh"]],
  ["Trần Triệu Luật", ["tanbinh"]],
  ["Hát Giang", ["tanbinh"]],
  ["Sơn Hưng", ["tanbinh"]],
  ["Phạm Cự Lượng", ["tanbinh"]],
  ["Giải Phóng", ["tanbinh"]],
  ["Nguyễn Hiến Lê", ["tanbinh"]],
  ["Huỳnh Văn Nghệ", ["tanbinh"]],
  ["Tân Hương", ["tanphu"]],
  ["Nguyễn Sơn", ["tanphu"]],
  ["Thoại Ngọc Hầu", ["tanphu"]],
  ["Tây Thạnh", ["tanphu"]],
  ["Tô Hiệu", ["tanphu"]],
  ["Lê Trọng Tấn", ["tanphu", "binhtan"]],
  ["Phan Anh", ["tanphu", "binhtan"]],
  ["Tân Quý", ["tanphu"]],
  ["Võ Công Tồn", ["tanphu"]],
  ["Gò Dầu", ["tanphu"]],
  ["Bờ Bao Tân Thắng", ["tanphu"]],
  ["Trịnh Đình Trọng", ["tanphu"]],
  ["Văn Cao", ["tanphu"]],
  ["Nguyễn Văn Săng", ["tanphu"]],
  ["Thạch Lam", ["tanphu"]],
  ["Phú Thọ Hòa", ["tanphu"]],
  ["Lê Thúc Hoạch", ["tanphu"]],
  ["Lê Lộ", ["tanphu"]],
  ["Nguyễn Hữu Tiến", ["tanphu"]],
  ["Lê Văn Phan", ["tanphu"]],
  ["Dương Văn Dương", ["tanphu"]],
  ["Nguyễn Súy", ["tanphu"]],
  ["Lê Niệm", ["tanphu"]],
  ["Bình Long", ["tanphu", "binhtan"]],
  ["Nguyễn Cảnh Chân", ["tanphu"]],
  ["Lê Cảnh Tuân", ["tanphu"]],
  ["Phạm Vấn", ["tanphu"]],
  ["Nguyễn Văn Dưỡng", ["tanphu"]],
  ["Tân Sơn Nhì", ["tanphu"]],
  ["Đỗ Nhuận", ["tanphu"]],
  ["Đặng Thế Phong", ["tanphu"]],
  ["Nguyễn Thế Truyện", ["tanphu"]],
  ["Lý Thánh Tông", ["tanphu"]],
  ["Trương Vĩnh Ký", ["tanphu"]],
  ["Nguyễn Quý Anh", ["tanphu"]],
  ["Phạm Quý Thích", ["tanphu"]],
  ["Lương Thế Vinh", ["tanphu"]],
  ["Nguyễn Hậu", ["tanphu"]],
  ["Hoàng Ngọc Phách", ["tanphu"]],
  ["Huỳnh Thiện Lộc", ["tanphu"]],
  ["Tân Thắng", ["tanphu"]],
  ["Nguyễn Lý", ["tanphu"]],
  ["Lê Đình Thám", ["tanphu"]],
  ["Nguyễn Văn Yến", ["tanphu"]],
  ["Hiền Vương", ["tanphu"]],
  ["Mã Lò", ["binhtan"]],
  ["Tỉnh Lộ 10", ["binhtan", "binhchanh"]],
  ["Hương Lộ 2", ["binhtan"]],
  ["Tên Lửa", ["binhtan"]],
  ["Võ Văn Vân", ["binhtan", "binhchanh"]],
  ["Nguyễn Cửu Phú", ["binhtan", "binhchanh"]],
  ["Liên Khu 4-5", ["binhtan"]],
  ["Nguyễn Thị Tú", ["binhtan"]],
  ["Vành Đai Trong", ["binhtan"]],
  ["Lê Tấn Bê", ["binhtan"]],
  ["Tân Hòa Đông", ["binhtan"]],
  ["Phạm Đăng Giảng", ["binhtan"]],
  ["Nguyễn Văn Cự", ["binhtan"]],
  ["Trương Phước Phan", ["binhtan"]],
  ["Ấp Chiến Lược", ["binhtan"]],
  ["Gò Xoài", ["binhtan"]],
  ["Lê Cơ", ["binhtan"]],
  ["Ngô Ngãi", ["binhtan"]],
  ["Sơn Kỳ", ["binhtan", "tanphu"]],
  ["Nguyễn Hữu Trí", ["binhtan", "binhchanh"]],
  ["Hoàng Văn Hợp", ["binhtan"]],
  ["Hương Lộ 3", ["binhtan"]],
  ["Liên Khu 5-6", ["binhtan"]],
  ["Nguyễn Triệu", ["binhtan"]],
  ["Bùi Tư Toàn", ["binhtan"]],
  ["Võ Văn Ngân", ["thuduc"]],
  ["Đặng Văn Bi", ["thuduc"]],
  ["Hoàng Diệu 2", ["thuduc"]],
  ["Nguyễn Văn Bá", ["thuduc"]],
  ["Nguyễn Thị Định", ["thuduc"]],
  ["Mai Chí Thọ", ["thuduc"]],
  ["Đỗ Xuân Hợp", ["thuduc"]],
  ["Lã Xuân Oai", ["thuduc"]],
  ["Man Thiện", ["thuduc"]],
  ["Trường Thọ", ["thuduc"]],
  ["Linh Trung", ["thuduc"]],
  ["Dương Đình Hội", ["thuduc"]],
  ["Nguyễn Xiển", ["thuduc"]],
  ["Lương Định Của", ["thuduc"]],
  ["Thảo Điền", ["thuduc"]],
  ["Quốc Hương", ["thuduc"]],
  ["Xuân Thủy", ["thuduc"]],
  ["Nguyễn Văn Hưởng", ["thuduc"]],
  ["Trần Não", ["thuduc"]],
  ["Nguyễn Cơ Thạch", ["thuduc"]],
  ["Hiệp Bình", ["thuduc"]],
  ["Nguyễn Văn Tăng", ["thuduc"]],
  ["Tăng Nhơn Phú", ["thuduc"]],
  ["Lê Văn Chí", ["thuduc"]],
  ["Ngô Chí Quốc", ["thuduc"]],
  ["Tam Bình", ["thuduc"]],
  ["Gò Dưa", ["thuduc"]],
  ["Đình Phong Phú", ["thuduc"]],
  ["Lò Lu", ["thuduc"]],
  ["Hoàng Hữu Nam", ["thuduc"]],
  ["Nguyễn Thị Tư", ["thuduc"]],
  ["Lê Hữu Kiều", ["thuduc"]],
  ["Nguyễn Hoàng", ["thuduc"]],
  ["Vành Đai 2", ["thuduc"]],
  ["Lê Văn Thịnh", ["thuduc"]],
  ["Bưng Ông Thoàn", ["thuduc"]],
  ["Cây Xoài", ["thuduc"]],
  ["Nam Cao", ["thuduc"]],
  ["Tây Hòa", ["thuduc"]],
  ["Phước Thiện", ["thuduc"]],
  ["Dương Văn Cam", ["thuduc"]],
  ["Trương Văn Hải", ["thuduc"]],
  ["Gò Cát", ["thuduc"]],
  ["Hữu Nghị", ["thuduc"]],
  ["Hồ Văn Tư", ["thuduc"]],
  ["Chương Dương", ["thuduc"]],
  ["Linh Đông", ["thuduc"]],
  ["Tô Vĩnh Diện", ["thuduc"]],
  ["Lê Thị Hoa", ["thuduc"]],
  ["Đoàn Công Hớn", ["thuduc"]],
  ["Bà Triệu", ["hocmon"]],
  ["Huỳnh Thị Hai", ["hocmon"]],
  ["Huỳnh Thị Na", ["hocmon"]],
  ["Nguyễn Văn Bứa", ["hocmon"]],
  ["Lê Thị Hà", ["hocmon"]],
  ["Đỗ Văn Dậy", ["hocmon"]],
  ["Dương Công Khi", ["hocmon"]],
  ["Trịnh Thị Miếng", ["hocmon"]],
  ["Quốc Lộ 1A", ["hocmon", "binhchanh", "binhtan"]],
  ["Nguyễn Văn Công", ["hocmon"]],
  ["Nguyễn Thị Sóc", ["hocmon"]],
  ["Nguyễn Thị Thử", ["hocmon"]],
  ["Phạm Thị Giây", ["hocmon"]],
  ["Trương Văn Thành", ["hocmon"]],
  ["Xuân Thới Sơn", ["hocmon"]],
  ["Tỉnh Lộ 9", ["hocmon"]],
  ["Bùi Công Trừng", ["hocmon"]],
  ["Tỉnh Lộ 8", ["cuchi"]],
  ["Nguyễn Thị Rành", ["cuchi"]],
  ["Nguyễn Văn Khạ", ["cuchi"]],
  ["Tỉnh Lộ 15", ["cuchi"]],
  ["Võ Văn Bích", ["cuchi"]],
  ["Phạm Văn Cội", ["cuchi"]],
  ["Trần Văn Chẩm", ["cuchi"]],
  ["Tỉnh Lộ 2", ["cuchi"]],
  ["Tỉnh Lộ 7", ["cuchi"]],
  ["Nguyễn Kim Cương", ["cuchi"]],
  ["Liêu Bình Hương", ["cuchi"]],
  ["Huỳnh Minh Mương", ["cuchi"]],
  ["Quốc Lộ 22B", ["cuchi"]],
  ["Nguyễn Văn Hoài", ["cuchi"]],
  ["Nguyễn Giao", ["cuchi"]],
  ["Nguyễn Bình", ["nhabe"]],
  ["Lê Văn Lương", ["nhabe", "q7"]],
  ["Huỳnh Tấn Phát", ["nhabe", "q7"]],
  ["Đào Sư Tích", ["nhabe"]],
  ["Nguyễn Văn Tạo", ["nhabe"]],
  ["Nguyễn Văn Linh", ["nhabe", "binhchanh", "q7"]],
  ["Phước Kiển", ["nhabe"]],
  ["Dương Cát Lợi", ["nhabe"]],
  ["Trần Đại Nghĩa", ["binhchanh"]],
  ["Vĩnh Lộc", ["binhchanh"]],
  ["Đinh Đức Thiện", ["binhchanh"]],
  ["Quách Điêu", ["binhchanh"]],
  ["Võ Hữu Lợi", ["binhchanh"]],
  ["Trịnh Quang Nghị", ["binhchanh"]],
  ["Tân Túc", ["binhchanh"]],
  ["Liên Ấp 2-6", ["binhchanh"]],
  ["Láng Le Bàu Cò", ["binhchanh"]],
  ["Hương Lộ 80", ["binhchanh"]],
  ["Hương Lộ 11", ["binhchanh"]],
  ["Lê Đình Chi", ["binhchanh"]],
  ["Đoàn Nguyễn Tuấn", ["binhchanh"]],
  ["Bùi Thanh Khiết", ["binhchanh"]],
  ["Tân Liêm", ["binhchanh"]],
  ["Rừng Sác", ["cangio"]],
  ["Lương Văn Nho", ["cangio"]],
  ["Đường 30/4", ["cangio"]],
  ["Dương Văn Hạnh", ["cangio"]],
  ["Đào Cử", ["cangio"]],
  ["Duyên Hải", ["cangio"]],
  ["Lý Nhơn", ["cangio"]],
  ["Bình Khánh", ["cangio"]],
  ["Đoàn Văn Cự", ["cangio"]],
];

const ALL_STREETS: ReadonlyArray<readonly [string, ReadonlyArray<string>]> = (() => {
  const seen = new Set<string>();
  const out: Array<readonly [string, ReadonlyArray<string>]> = [];
  for (const entry of [...STREETS, ...MORE_STREETS]) {
    if (seen.has(entry[0])) continue;
    seen.add(entry[0]);
    out.push(entry);
  }
  return out;
})();

const WARD_FOR_STREET: Readonly<Record<string, string>> = {
  "Nguyễn Huệ": "Phường Bến Nghé",
  "Lê Lợi": "Phường Bến Thành",
  "Đồng Khởi": "Phường Bến Nghé",
  "Lý Tự Trọng": "Phường Bến Nghé",
  Pasteur: "Phường Bến Nghé",
  "Nguyễn Thị Minh Khai": "Phường Đa Kao",
  "Hai Bà Trưng": "Phường Tân Định",
  "Quốc Lộ 13": "Phường Hiệp Bình Phước",
  "Huỳnh Thị Na": "Xã Đông Thạnh",
  "Phạm Văn Đồng": "Phường 1",
};

function exactStreet(street: string) {
  const m = /^(?:(?:số\s+)?\d+[a-z]?(?:[/-]\d+[a-z]?)*\s+)?(.*)$/i.exec(street.trim());
  const name = stripMarks(m?.[1] ?? street).trim();
  return ALL_STREETS.find((e) => stripMarks(e[0]) === name) ?? null;
}

/** Streets starting with, or containing, what was typed. Prefix matches rank first. */
function predictStreets(typedStreet: string): Array<readonly [string, ReadonlyArray<string>]> {
  const q = stripMarks(typedStreet).trim();
  if (q.length < 2) return [];
  const starts: Array<readonly [string, ReadonlyArray<string>]> = [];
  const contains: Array<readonly [string, ReadonlyArray<string>]> = [];
  for (const entry of ALL_STREETS) {
    const name = stripMarks(entry[0]);
    if (name.startsWith(q)) starts.push(entry);
    else if (
      name.split(" ").some((w, i, arr) => name.includes(q) && arr.slice(i).join(" ").startsWith(q))
    )
      contains.push(entry);
  }
  return [...starts, ...contains];
}

const HAS_CITY = /h[oồ]\s*ch[ií]\s*minh|ho chi minh|tp\.?\s*hcm|tphcm/i;
const HAS_WARD = /\b(?:ph[uư][oờ]ng|x[aã]|th[iị] tr[aấ]n|p\.)\s*\w+/i;
const ONLY_HOUSE_NUMBER = /^(?:số\s+)?\d+[a-z]?(?:[/-]\d+[a-z]?)*$/i;

function make(
  index: number,
  text: string,
  district: District,
  hasHouseNumber: boolean,
  name: string,
): AddressSuggestion {
  return {
    id: `demo-${index}-${text}`,
    name,
    fullAddress: text,
    lat: district.lat,
    lng: district.lng,
    hasHouseNumber,
    inSupportedArea: !isOuterDistrictLabel(text),
    source: "demo",
  };
}

export function createDemoAddressSuggestions(query: string): AddressSuggestion[] {
  const entered = query.trim().replace(/\s+/g, " ");
  if (entered.length < 2) return [];

  const found = findDistrict(entered);
  const house = /^(?:số\s+)?\d+[a-z]?(?:[/-]\d+[a-z]?)*(?:\s|,|$)/i.test(entered);

  // The street part is whatever was typed, minus the district words.
  let streetRaw = found ? `${entered.slice(0, found.start)} ${entered.slice(found.end)}` : entered;
  streetRaw = streetRaw.replace(/\b(?:tp\.?|th[aà]nh ph[oố])\s*$/i, "").replace(/[,\s]+$/, "");
  let street = tidy(streetRaw.split(",")[0] ?? streetRaw);
  if (ONLY_HOUSE_NUMBER.test(street)) street = `${street} Đinh Tiên Hoàng`;
  if (!street) street = tidy(entered);

  const defaultDistrict = DISTRICTS["q1"] as District;
  // No district typed, but the street is a known one: use where that street really is for the fee.
  const knownStreet = found ? null : exactStreet(street);
  const first = found
    ? (DISTRICTS[found.key] as District)
    : (knownStreet && DISTRICTS[knownStreet[1][0] as string]) || defaultDistrict;

  // A commune/town of the district was typed: show one clean, complete address.
  if (found && !HAS_WARD.test(entered)) {
    const district = DISTRICTS[found.key] as District;
    const hit = extractWard(streetRaw, district);
    if (hit) {
      const line = tidy((hit.rest.split(",")[0] ?? hit.rest).trim()) || street;
      const text = `${line}, ${hit.ward}, ${district.label}`;
      return [make(0, text, district, house, line)];
    }
  }

  // 1) Exactly what the customer typed (tidied), never with extra districts added.
  const wardGiven = HAS_WARD.test(entered);
  const typedFull =
    found && !wardGiven
      ? `${street}, ${first.label}`
      : ONLY_HOUSE_NUMBER.test(entered)
        ? street
        : tidy(entered);
  const results: AddressSuggestion[] = [make(0, typedFull, first, house, street)];

  // Well-known places (universities, schools, malls...) pop up with their full address.
  if (!HAS_WARD.test(entered)) {
    const places = searchDemoPlaces(streetRaw || entered);
    if (places.length > 0) {
      places.forEach((place, i) => {
        results.push({
          id: `place-${i}-${place.name}`,
          name: place.name,
          fullAddress: `${place.name}, ${place.address}`,
          lat: place.lat,
          lng: place.lng,
          hasHouseNumber: true,
          inSupportedArea: !isOuterDistrictLabel(place.address),
          source: "demo",
        });
      });
      return results;
    }
  }

  // The customer already gave a ward: nothing more to suggest.
  if (found && HAS_WARD.test(entered)) return results;
  if (!found && (HAS_CITY.test(entered) || HAS_WARD.test(entered))) return results;

  // 2) Real wards of the typed district, or of nearby districts when only a street was typed.
  if (found) {
    first.wards.slice(0, 4).forEach((ward, i) => {
      results.push(make(i + 1, `${street}, ${ward}, ${first.label}`, first, house, street));
    });
  } else {
    const houseMatch = /^((?:số\s+)?\d+[a-z]?(?:[/-]\d+[a-z]?)*)\s+(.*)$/i.exec(street);
    const houseText = houseMatch ? tidy(houseMatch[1] ?? "") : "";
    const typedName = houseMatch ? (houseMatch[2] ?? "") : street;
    const predicted = predictStreets(typedName);
    if (predicted.length > 0) {
      // Predictions: the streets that match what is being typed, each with a real ward.
      predicted.slice(0, 5).forEach(([name, keys], i) => {
        const d = DISTRICTS[keys[0] as string] as District;
        const ward = WARD_FOR_STREET[name] ?? (d.wards[0] as string);
        const line = houseText ? `${houseText} ${name}` : name;
        results.push(make(i + 1, `${line}, ${ward}, ${d.label}`, d, Boolean(houseText), line));
      });
    } else {
      (["q1", "q3", "binhthanh", "phunhuan"] as const).forEach((key, i) => {
        const d = DISTRICTS[key] as District;
        const ward = d.wards[0] as string;
        results.push(make(i + 1, `${street}, ${ward}, ${d.label}`, d, house, street));
      });
    }
  }
  return results;
}
