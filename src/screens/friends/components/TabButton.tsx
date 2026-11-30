import React from "react";
import { useAppTheme } from "../../../theme";
import { TouchableOpacity, View } from "react-native";
import { Text } from "../../../components/common/Text";

interface TabButtonProps {
  label: string;
  active: boolean;
  count?: number;
  onPress: () => void;
}

export function TabButton({ label, active, count, onPress }: TabButtonProps) {
  const { colors } = useAppTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      style={{
        flex: 1,
        alignItems: "center",
        paddingVertical: 10,
        borderBottomWidth: 2,
        borderBottomColor: active ? colors.primary : "transparent",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
        <Text
          style={{
            fontSize: 13,
            fontWeight: "600",
            color: active ? colors.primary : colors.mutedForeground,
          }}
        >
          {label}
        </Text>
        {count && count > 0 ? (
          <View
            style={{
              backgroundColor: colors.danger,
              borderRadius: 10,
              minWidth: 18,
              height: 18,
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 4,
            }}
          >
            <Text style={{ color: colors.primaryForeground, fontSize: 10, fontWeight: "700" }}>{count}</Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}
