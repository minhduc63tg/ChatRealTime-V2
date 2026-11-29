/**
 * Bảng màu dạng giá trị JS cho những chỗ không dùng được className:
 * prop `color` của icon, ActivityIndicator, placeholderTextColor, RefreshControl, StatusBar, style={{}}.
 *
 * PHẢI giữ đồng bộ với token trong src/global.css (cùng tên, dạng camelCase).
 */
export type ThemeColors = {
  primary: string;
  primaryStrong: string;
  primarySoft: string;
  primaryForeground: string;
  /** Gradient nhấn (nút chính, bubble của mình, header). */
  accentFrom: string;
  accentTo: string;
  background: string;
  foreground: string;
  surface: string;
  surfaceSecondary: string;
  surfaceElevated: string;
  mutedForeground: string;
  border: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  overlay: string;
};

export const lightColors: ThemeColors = {
  primary: "#7c3aed",
  primaryStrong: "#6d28d9",
  primarySoft: "#ede9fe",
  primaryForeground: "#ffffff",
  accentFrom: "#7c3aed",
  accentTo: "#c026d3",
  background: "#f7f5fb",
  foreground: "#1a1523",
  surface: "#ffffff",
  surfaceSecondary: "#f1edf8",
  surfaceElevated: "#ffffff",
  mutedForeground: "#6b6478",
  border: "#e6e0f0",
  danger: "#dc2626",
  dangerSoft: "#fee2e2",
  success: "#16a34a",
  successSoft: "#dcfce7",
  warning: "#d97706",
  warningSoft: "#fef3c7",
  overlay: "rgba(15, 10, 25, 0.45)",
};

export const darkColors: ThemeColors = {
  primary: "#8b5cf6",
  primaryStrong: "#a78bfa",
  primarySoft: "#2a1f45",
  primaryForeground: "#ffffff",
  accentFrom: "#8b5cf6",
  accentTo: "#d946ef",
  background: "#0e0b14",
  foreground: "#f3f0f8",
  surface: "#17131f",
  surfaceSecondary: "#211b2c",
  surfaceElevated: "#2a2337",
  mutedForeground: "#a59db5",
  border: "#2e2740",
  danger: "#f87171",
  dangerSoft: "#3b1219",
  success: "#4ade80",
  successSoft: "#0f2a1a",
  warning: "#fbbf24",
  warningSoft: "#2e2208",
  overlay: "rgba(0, 0, 0, 0.6)",
};

export const palettes = { light: lightColors, dark: darkColors } as const;
