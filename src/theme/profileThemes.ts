/** Màu chủ đề trang cá nhân. Giữ khớp ChatRealTime-Web/src/shared/profile-themes.ts và PROFILE_THEMES ở backend. */
export const PROFILE_THEMES: Record<string, { label: string; from: string; to: string }> = {
  violet: { label: "Tím", from: "#7c3aed", to: "#c026d3" },
  sunset: { label: "Hoàng hôn", from: "#c2410c", to: "#db2777" },
  ocean: { label: "Biển", from: "#0c4a6e", to: "#0e7490" },
  forest: { label: "Rừng", from: "#14532d", to: "#0f766e" },
  candy: { label: "Kẹo", from: "#db2777", to: "#9333ea" },
  midnight: { label: "Đêm", from: "#1e1b4b", to: "#4338ca" },
};

export function profileThemeColors(key?: string | null): [string, string] {
  const theme = PROFILE_THEMES[String(key || "")] || PROFILE_THEMES.violet;
  return [theme.from, theme.to];
}
