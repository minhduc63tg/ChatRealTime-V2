import React from "react";
import { View } from "react-native";
import { Text } from "./Text";

interface BadgeProps {
  /** Số hiển thị; > 99 hiển thị "99+". Bỏ trống + dot=true để chỉ hiện chấm. */
  count?: number;
  dot?: boolean;
  tone?: "danger" | "primary";
}

/** Huy hiệu số chưa đọc (viền cùng màu nền để tách khỏi icon phía sau). */
export function Badge({ count, dot = false, tone = "danger" }: BadgeProps) {
  const bg = tone === "danger" ? "bg-danger" : "bg-primary";
  if (dot) {
    return <View className={`w-2.5 h-2.5 rounded-full border-2 border-surface ${bg}`} />;
  }
  if (!count || count <= 0) return null;
  const label = count > 99 ? "99+" : String(count);
  return (
    <View
      className={`rounded-full border-2 border-surface items-center justify-center px-1 ${bg}`}
      style={{ minWidth: 20, height: 20 }}
      accessibilityLabel={`${label} chưa đọc`}
    >
      <Text className="text-[10px] font-bold text-primary-foreground">{label}</Text>
    </View>
  );
}
