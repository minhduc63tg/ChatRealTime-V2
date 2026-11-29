import {
  BeVietnamPro_400Regular,
  BeVietnamPro_500Medium,
  BeVietnamPro_600SemiBold,
  BeVietnamPro_700Bold,
  BeVietnamPro_800ExtraBold,
} from "@expo-google-fonts/be-vietnam-pro";

/** Truyền cho useFonts() trong App.tsx. Key là tên family dùng trong style.fontFamily. */
export const appFonts = {
  BeVietnamPro_400Regular,
  BeVietnamPro_500Medium,
  BeVietnamPro_600SemiBold,
  BeVietnamPro_700Bold,
  BeVietnamPro_800ExtraBold,
};

/**
 * Trên React Native mỗi độ đậm là một file font riêng, nên phải đổi fontFamily theo weight
 * (đặt fontWeight cho font tùy chỉnh sẽ bị bỏ qua hoặc bị "tô đậm giả" trên Android).
 */
const FAMILY_BY_WEIGHT: Record<number, keyof typeof appFonts> = {
  100: "BeVietnamPro_400Regular",
  200: "BeVietnamPro_400Regular",
  300: "BeVietnamPro_400Regular",
  400: "BeVietnamPro_400Regular",
  500: "BeVietnamPro_500Medium",
  600: "BeVietnamPro_600SemiBold",
  700: "BeVietnamPro_700Bold",
  800: "BeVietnamPro_800ExtraBold",
  900: "BeVietnamPro_800ExtraBold",
};

const WEIGHT_BY_CLASS: Record<string, number> = {
  thin: 100,
  extralight: 200,
  light: 300,
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
  black: 900,
};

const FONT_WEIGHT_CLASS = /(?:^|\s)font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)(?=\s|$)/g;

/** Độ đậm từ className (class cuối cùng thắng, giống CSS). Không có thì trả về undefined. */
export function weightFromClassName(className?: string): number | undefined {
  if (!className) return undefined;
  let weight: number | undefined;
  for (const match of className.matchAll(FONT_WEIGHT_CLASS)) {
    weight = WEIGHT_BY_CLASS[match[1]];
  }
  return weight;
}

/** Chuẩn hóa fontWeight của style ("bold", "600", 600...) thành số. */
export function normalizeWeight(value: unknown): number | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (value === "bold") return 700;
  if (value === "normal") return 400;
  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
}

export function fontFamilyForWeight(weight = 400): string {
  const rounded = Math.min(900, Math.max(100, Math.round(weight / 100) * 100));
  return FAMILY_BY_WEIGHT[rounded] ?? FAMILY_BY_WEIGHT[400];
}
