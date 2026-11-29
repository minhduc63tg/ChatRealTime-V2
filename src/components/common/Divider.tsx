import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "./Text";

interface DividerProps {
  /** Lùi lề trái (px), ví dụ để thẳng hàng với nội dung sau avatar. */
  inset?: number;
  /** Chữ ở giữa đường kẻ (ví dụ "hoặc", ngày trong khung chat). */
  label?: string;
  className?: string;
}

/** Đường kẻ mảnh theo màu border của theme. */
export function Divider({ inset = 0, label, className = "" }: DividerProps) {
  if (!label) {
    return <View className={`bg-border ${className}`} style={{ height: StyleSheet.hairlineWidth, marginLeft: inset }} />;
  }
  return (
    <View className={`flex-row items-center ${className}`} style={{ marginLeft: inset }}>
      <View className="flex-1 bg-border" style={{ height: StyleSheet.hairlineWidth }} />
      <Text className="mx-3 text-xs font-medium text-muted-foreground">{label}</Text>
      <View className="flex-1 bg-border" style={{ height: StyleSheet.hairlineWidth }} />
    </View>
  );
}
