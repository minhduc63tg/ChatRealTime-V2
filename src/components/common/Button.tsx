import React from "react";
import { ActivityIndicator, View, type ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useAppTheme } from "../../theme";
import { Icon, type IconName } from "./Icon";
import { PressableScale } from "./PressableScale";
import { Text } from "./Text";

type ButtonVariant = "primary" | "secondary" | "soft" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: IconName;
  rightIcon?: IconName;
  /** Chiếm hết chiều ngang (mặc định true). */
  fullWidth?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

const HEIGHT: Record<ButtonSize, number> = { sm: 40, md: 50, lg: 56 };
const TEXT_CLASS: Record<ButtonSize, string> = { sm: "text-sm", md: "text-base", lg: "text-lg" };
const ICON_SIZE: Record<ButtonSize, number> = { sm: 16, md: 18, lg: 20 };

/**
 * Nút bấm chung.
 * - primary: nền gradient tím (accentFrom → accentTo), chữ trắng.
 * - secondary: nền surface, viền.
 * - soft: nền primary-soft, chữ primary.
 * - ghost: trong suốt, chữ primary.
 * - danger: nền danger, chữ trắng.
 */
export function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  fullWidth = true,
  style,
  accessibilityLabel,
}: ButtonProps) {
  const { colors, isDark } = useAppTheme();
  const isDisabled = disabled || loading;
  const height = HEIGHT[size];

  const contentColor = {
    primary: colors.primaryForeground,
    danger: colors.primaryForeground,
    secondary: colors.foreground,
    soft: colors.primary,
    ghost: colors.primary,
  }[variant];

  const containerClass = {
    primary: "",
    danger: "bg-danger",
    secondary: "bg-surface border border-border",
    soft: "bg-primary-soft",
    ghost: "bg-transparent",
  }[variant];

  // Bóng màu tím nhẹ cho nút chính ở chế độ sáng; chế độ tối không dùng bóng.
  const shadow: ViewStyle =
    variant === "primary" && !isDark && !isDisabled
      ? { shadowColor: colors.primary, shadowOpacity: 0.28, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 4 }
      : {};

  const content = (
    <View className="flex-row items-center justify-center px-5" style={{ height }}>
      {loading ? (
        <ActivityIndicator color={contentColor} />
      ) : (
        <>
          {leftIcon ? <Icon name={leftIcon} size={ICON_SIZE[size]} color={contentColor} style={{ marginRight: 8 }} /> : null}
          <Text className={`${TEXT_CLASS[size]} font-semibold`} style={{ color: contentColor }} numberOfLines={1}>
            {title}
          </Text>
          {rightIcon ? <Icon name={rightIcon} size={ICON_SIZE[size]} color={contentColor} style={{ marginLeft: 8 }} /> : null}
        </>
      )}
    </View>
  );

  return (
    <PressableScale
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      hostStyle={{ alignSelf: fullWidth ? "stretch" : "flex-start" }}
      className={`rounded-2xl overflow-hidden ${containerClass}`}
      style={[{ borderRadius: 16 }, shadow, isDisabled ? { opacity: 0.55 } : null, style]}
    >
      {variant === "primary" ? (
        <LinearGradient colors={[colors.accentFrom, colors.accentTo]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
          {content}
        </LinearGradient>
      ) : (
        content
      )}
    </PressableScale>
  );
}
