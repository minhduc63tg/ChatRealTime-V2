import React from "react";
import { useAppTheme } from "../../../theme";
import { ActivityIndicator, View } from "react-native";
import { Text } from "../../../components/common/Text";

interface FriendsListPlaceholderProps {
  loading: boolean;
  icon: string;
  title: string;
  subtitle: string;
}

export function FriendsListPlaceholder({
  loading,
  icon,
  title,
  subtitle,
}: FriendsListPlaceholderProps) {
  const { colors } = useAppTheme();
  if (loading) {
    return (
      <View style={{ alignItems: "center", paddingTop: 60 }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={{ alignItems: "center", paddingTop: 60, paddingHorizontal: 32 }}>
      <Text style={{ fontSize: 48, marginBottom: 12 }}>{icon}</Text>
      <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground, marginBottom: 6 }}>
        {title}
      </Text>
      <Text style={{ fontSize: 13, color: colors.mutedForeground, textAlign: "center" }}>{subtitle}</Text>
    </View>
  );
}
