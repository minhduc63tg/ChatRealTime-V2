import React from "react";
import { View } from "react-native";
import { useAppTheme } from "../../theme";
import { Button } from "./Button";
import { Icon, isIconName } from "./Icon";
import { Text } from "./Text";

interface EmptyStateProps {
  /** Tên icon (khuyên dùng, ví dụ "chat", "bell") hoặc emoji cũ. */
  icon?: string;
  title: string;
  subtitle?: string;
  /** Nút hành động gợi ý (ví dụ "Tìm bạn bè"). */
  action?: { label: string; onPress: () => void };
}

/** Trạng thái trống: icon lớn trong vòng tròn tím nhạt + lời giải thích + nút hành động tùy chọn. */
export function EmptyState({ icon = "info", title, subtitle, action }: EmptyStateProps) {
  const { colors } = useAppTheme();
  return (
    <View className="flex-1 items-center justify-center py-16 px-8">
      <View className="w-20 h-20 rounded-full bg-primary-soft items-center justify-center mb-5">
        {isIconName(icon) ? <Icon name={icon} size={36} color={colors.primary} /> : <Text className="text-4xl">{icon}</Text>}
      </View>
      <Text className="text-base font-bold text-foreground text-center">{title}</Text>
      {subtitle ? <Text className="text-sm text-muted-foreground text-center mt-2 leading-5">{subtitle}</Text> : null}
      {action ? (
        <View className="mt-6">
          <Button title={action.label} onPress={action.onPress} variant="soft" size="sm" fullWidth={false} />
        </View>
      ) : null}
    </View>
  );
}
