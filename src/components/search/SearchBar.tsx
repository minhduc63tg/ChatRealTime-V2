import React from "react";
import { Pressable, View } from "react-native";
import { useAppTheme } from "../../theme";
import { TextInput } from "../common/Text";
import { Icon } from "../common/Icon";

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  onSubmit?: () => void;
}

/** Thanh tìm kiếm dạng viên thuốc, có nút xóa nhanh. */
export function SearchBar({ value, onChangeText, placeholder = "Tìm kiếm...", autoFocus, onSubmit }: SearchBarProps) {
  const { colors } = useAppTheme();
  return (
    <View className="flex-row items-center bg-surface-secondary rounded-full px-4 mx-4 my-3" style={{ height: 46 }}>
      <Icon name="search" size={19} color={colors.mutedForeground} />
      <TextInput
        className="flex-1 text-[15px] text-foreground ml-2.5"
        style={{ height: "100%" }}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        selectionColor={colors.primary}
        value={value}
        onChangeText={onChangeText}
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus={autoFocus}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        accessibilityLabel={placeholder}
      />
      {value ? (
        <Pressable onPress={() => onChangeText("")} hitSlop={10} accessibilityRole="button" accessibilityLabel="Xóa nội dung tìm kiếm">
          <Icon name="close-circle" size={18} color={colors.mutedForeground} />
        </Pressable>
      ) : null}
    </View>
  );
}
