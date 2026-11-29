import { lightColors } from "../theme/palette";

/**
 * @deprecated Dùng `useAppTheme().colors` (src/theme) để màu đổi theo chế độ sáng/tối.
 * Giữ tạm cho code chưa chuyển; sẽ xóa ở giai đoạn 3.
 */
export const colors = {
  primary: lightColors.primary,
  primaryLight: "#a78bfa",
  primaryDark: lightColors.primaryStrong,
  background: lightColors.background,
  surface: lightColors.surface,
  surfaceSecondary: lightColors.surfaceSecondary,
  text: lightColors.foreground,
  textSecondary: lightColors.mutedForeground,
  textMuted: lightColors.mutedForeground,
  border: lightColors.border,
  borderLight: lightColors.border,
  danger: lightColors.danger,
  success: lightColors.success,
  warning: lightColors.warning,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};
