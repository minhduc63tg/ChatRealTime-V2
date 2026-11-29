import React from "react";
import { Pressable, View } from "react-native";
import { useAppTheme } from "../../theme";
import { Icon, type IconName } from "./Icon";
import { Text } from "./Text";

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  /** Kích thước nhỏ cho thẻ hiển thị (không bấm). */
  size?: "sm" | "md";
}

/** Thẻ dạng viên thuốc: bộ lọc, gợi ý trả lời, hashtag... */
export function Chip({ label, selected = false, onPress, icon, size = "md" }: ChipProps) {
  const { colors } = useAppTheme();
  const tone = selected ? "bg-primary border-primary" : "bg-surface-secondary border-transparent";
  const textClass = selected ? "text-primary-foreground" : "text-foreground";
  const iconColor = selected ? colors.primaryForeground : colors.mutedForeground;
  const padding = size === "sm" ? "px-2.5 py-1" : "px-3.5 py-2";
  const body = (
    <View className={`flex-row items-center rounded-full border ${tone} ${padding}`}>
      {icon ? <Icon name={icon} size={size === "sm" ? 13 : 15} color={iconColor} style={{ marginRight: 5 }} /> : null}
      <Text className={`${size === "sm" ? "text-xs" : "text-sm"} font-medium ${textClass}`} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1 })}
    >
      {body}
    </Pressable>
  );
}
