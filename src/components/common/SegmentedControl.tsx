import React from "react";
import { Pressable, View } from "react-native";
import { useAppTheme } from "../../theme";
import { Icon, type IconName } from "./Icon";
import { Text } from "./Text";

export type SegmentOption<T extends string> = { value: T; label: string; icon?: IconName; badge?: number };

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

/** Nhóm nút chọn một (tab trong màn, chọn theme Sáng/Tối/Hệ thống...). */
export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  const { colors, isDark } = useAppTheme();
  return (
    <View className="flex-row bg-surface-secondary rounded-2xl p-1" accessibilityRole="tablist">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={{ flex: 1 }}
          >
            <View
              className={`flex-row items-center justify-center rounded-xl py-2.5 ${selected ? "bg-surface" : ""}`}
              style={
                selected && !isDark
                  ? { shadowColor: colors.foreground, shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 }
                  : undefined
              }
            >
            {option.icon ? (
              <Icon
                name={option.icon}
                active={selected}
                size={16}
                color={selected ? colors.primary : colors.mutedForeground}
                style={{ marginRight: 6 }}
              />
            ) : null}
            <Text className={`text-sm ${selected ? "font-semibold text-foreground" : "font-medium text-muted-foreground"}`} numberOfLines={1}>
              {option.label}
            </Text>
            {option.badge ? (
              <View className="ml-1.5 bg-danger rounded-full px-1.5" style={{ minWidth: 18 }}>
                <Text className="text-[10px] font-bold text-primary-foreground text-center">
                  {option.badge > 99 ? "99+" : option.badge}
                </Text>
              </View>
            ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
