import React, { type ReactNode } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../../theme";
import { Icon } from "./Icon";
import { Text } from "./Text";

interface TopBarProps {
  title: ReactNode;
  subtitle?: string;
  /** Nút trái (thường là "Quay lại"). Hiển thị kèm mũi tên. */
  leftAction?: {
    label?: string;
    onPress: () => void;
  };
  /** Rút gọn cho leftAction "Quay lại". */
  onBack?: () => void;
  rightAction?: ReactNode;
  safeArea?: boolean;
  /**
   * large: tiêu đề lớn căn trái (màn chính: Bảng tin, Tin nhắn...).
   * default: tiêu đề giữa, có nút quay lại (màn con).
   */
  variant?: "default" | "large";
  /** Bỏ đường viền dưới (khi bên dưới là thanh tìm kiếm/tab cùng nền). */
  borderless?: boolean;
}

export function TopBar({
  title,
  subtitle,
  leftAction,
  onBack,
  rightAction,
  safeArea = true,
  variant = "default",
  borderless = false,
}: TopBarProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const back = leftAction ?? (onBack ? { label: "", onPress: onBack } : undefined);
  // Nhãn cũ có thể chứa sẵn mũi tên ("← Quay lại") → bỏ đi vì đã có icon.
  const backLabel = String(back?.label || "").replace(/^[←<\s]+/, "");

  const titleNode =
    typeof title === "string" ? (
      <Text
        className={variant === "large" ? "text-2xl font-extrabold text-foreground" : "text-[17px] font-bold text-foreground text-center"}
        numberOfLines={1}
        accessibilityRole="header"
      >
        {title}
      </Text>
    ) : (
      title
    );

  const subtitleNode = subtitle ? (
    <Text className={`text-xs text-muted-foreground ${variant === "large" ? "" : "text-center"}`} numberOfLines={1}>
      {subtitle}
    </Text>
  ) : null;

  const backButton = back ? (
    <Pressable
      onPress={back.onPress}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={backLabel || "Quay lại"}
      style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
    >
      <View className="h-10 flex-row items-center pr-2">
        <Icon name="back" size={24} color={colors.primary} />
        {backLabel && variant !== "large" ? (
          <Text className="text-primary font-semibold text-[15px]" numberOfLines={1}>
            {backLabel}
          </Text>
        ) : null}
      </View>
    </Pressable>
  ) : null;

  return (
    <View
      className={`bg-surface ${borderless ? "" : "border-b border-border"}`}
      style={safeArea ? { paddingTop: insets.top } : undefined}
    >
      {variant === "large" ? (
        <View className="flex-row items-center px-4" style={{ minHeight: 60 }}>
          {backButton}
          <View className="flex-1 py-2">
            {titleNode}
            {subtitleNode}
          </View>
          {rightAction ? <View className="flex-row items-center ml-2">{rightAction}</View> : null}
        </View>
      ) : (
        <View className="h-14 flex-row items-center px-2">
          <View className="items-start" style={{ minWidth: 88 }}>
            {backButton}
          </View>
          <View className="flex-1 items-center">
            {titleNode}
            {subtitleNode}
          </View>
          <View className="items-end" style={{ minWidth: 88 }}>
            {rightAction ?? null}
          </View>
        </View>
      )}
    </View>
  );
}
