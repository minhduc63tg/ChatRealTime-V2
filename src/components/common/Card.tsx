import React, { type ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { useAppTheme } from "../../theme";

interface CardProps {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  size?: "none" | "sm" | "md" | "lg";
  /** elevated: bóng nhẹ (sáng) / viền (tối). outline: luôn viền. flat: không bóng, không viền. */
  variant?: "elevated" | "outline" | "flat";
  className?: string;
}

const PADDING = { none: "", sm: "p-3", md: "p-4", lg: "p-6" } as const;

/** Thẻ nội dung bo góc lớn. Chế độ tối dùng viền thay cho bóng (bóng gần như không thấy trên nền tối). */
export function Card({ children, style, size = "md", variant = "elevated", className = "" }: CardProps) {
  const { isDark, colors } = useAppTheme();
  const useBorder = variant === "outline" || (variant === "elevated" && isDark);
  const shadow: ViewStyle | null =
    variant === "elevated" && !isDark
      ? { shadowColor: colors.foreground, shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 2 }
      : null;

  return (
    <View
      className={`bg-surface rounded-3xl ${useBorder ? "border border-border" : ""} ${PADDING[size]} ${className}`}
      style={[shadow, style]}
    >
      {children}
    </View>
  );
}
