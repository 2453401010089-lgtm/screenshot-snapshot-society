import type { AddressSuggestion } from "./address-search";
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

const WARD_FOR_STREET: Readonly<Record<string, string>> = {
  "Nguyễn Huệ": "Phường Bến Nghé",
  "Lê Lợi": "Phường Bến Thành",
  "Đồng Khởi": "Phường Bến Nghé",
  "Lý Tự Trọng": "Phường Bến Nghé",
  Pasteur: "Phường Bến Nghé",
  "Nguyễn Thị Minh Khai": "Phường Đa Kao",
  "Hai Bà Trưng": "Phường Tân Định",
  "Quốc Lộ 13": "Phường Hiệp Bình Phước",
  "Phạm Văn Đồng": "Phường 1",
};

/** Streets starting with, or containing, what was typed. Prefix matches rank first. */
function predictStreets(typedStreet: string): Array<readonly [string, ReadonlyArray<string>]> {
  const q = stripMarks(typedStreet).trim();
  if (q.length < 2) return [];
  const starts: Array<readonly [string, ReadonlyArray<string>]> = [];
  const contains: Array<readonly [string, ReadonlyArray<string>]> = [];
  for (const entry of STREETS) {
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
    inSupportedArea: true,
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
  const first = found ? (DISTRICTS[found.key] as District) : defaultDistrict;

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
          inSupportedArea: true,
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
