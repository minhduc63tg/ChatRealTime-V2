import React from "react";
import { useAppTheme } from "../../../theme";
import { TouchableOpacity, View } from "react-native";
import { Text, TextInput } from "../../../components/common/Text";

interface FriendsSearchInputProps {
  value: string;
  onChangeText: (value: string) => void;
  onClear: () => void;
}

export function FriendsSearchInput({
  value,
  onChangeText,
  onClear,
}: FriendsSearchInputProps) {
  const { colors } = useAppTheme();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        paddingHorizontal: 16,
        paddingVertical: 10,
      }}
    >
      <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
      <TextInput
        style={{
          flex: 1,
          height: 40,
          backgroundColor: colors.surfaceSecondary,
          borderRadius: 20,
          paddingHorizontal: 14,
          fontSize: 14,
          color: colors.foreground,
        }}
        placeholder="Tìm theo tên hoặc email..."
        placeholderTextColor={colors.mutedForeground}
        value={value}
        onChangeText={onChangeText}
        autoFocus
      />
      {value.length > 0 ? (
        <TouchableOpacity onPress={onClear} style={{ marginLeft: 8 }}>
          <Text style={{ fontSize: 16, color: colors.mutedForeground }}>✕</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
