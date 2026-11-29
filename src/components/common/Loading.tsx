import React from "react";
import { ActivityIndicator, View } from "react-native";
import { useAppTheme } from "../../theme";
import { Text } from "./Text";

interface LoadingProps {
  message?: string;
}

/** Màn chờ toàn trang. */
export function Loading({ message }: LoadingProps) {
  const { colors } = useAppTheme();
  return (
    <View className="flex-1 items-center justify-center bg-background" accessibilityRole="progressbar" accessibilityLabel={message ?? "Đang tải"}>
      <ActivityIndicator size="large" color={colors.primary} />
      {message ? <Text className="text-muted-foreground text-sm font-medium mt-4">{message}</Text> : null}
    </View>
  );
}
