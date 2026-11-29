import React from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { useAppTheme } from "../../theme";
import { Badge } from "./Badge";
import { Icon, type IconName } from "./Icon";
import { PressableScale } from "./PressableScale";

type IconButtonVariant = "ghost" | "soft" | "filled" | "surface";

interface IconButtonProps {
  icon: IconName;
  onPress?: () => void;
  /** Bắt buộc để trình đọc màn hình đọc được nút chỉ có icon. */
  accessibilityLabel: string;
  variant?: IconButtonVariant;
  size?: number;
  iconSize?: number;
  /** Màu icon (mặc định theo variant). */
  color?: string;
  /** Hiển thị số đếm (ví dụ thông báo chưa đọc). */
  badge?: number;
  active?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Nút tròn chỉ có icon. Vùng bấm tối thiểu 40×40 (có hitSlop nếu nhỏ hơn 44). */
export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  variant = "ghost",
  size = 40,
  iconSize = 22,
  color,
  badge,
  active,
  disabled,
  style,
}: IconButtonProps) {
  const { colors } = useAppTheme();
  const background = {
    ghost: "bg-transparent",
    soft: "bg-primary-soft",
    filled: "bg-primary",
    surface: "bg-surface-secondary",
  }[variant];
  const iconColor = color ?? (variant === "filled" ? colors.primaryForeground : variant === "soft" ? colors.primary : colors.foreground);
  const slop = Math.max(0, Math.ceil((44 - size) / 2));

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      hitSlop={slop ? { top: slop, bottom: slop, left: slop, right: slop } : undefined}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      scaleTo={0.92}
      className={`items-center justify-center rounded-full ${background}`}
      contentStyle={{ width: size, height: size }}
      style={[{ opacity: disabled ? 0.5 : 1 }, style]}
    >
      <Icon name={icon} size={iconSize} color={iconColor} active={active} />
      {badge ? (
        <View style={{ position: "absolute", top: -2, right: -2 }}>
          <Badge count={badge} />
        </View>
      ) : null}
    </PressableScale>
  );
}
