import React from "react";
import { useAppTheme } from "../../../theme";
import { ActivityIndicator, TouchableOpacity, View } from "react-native";
import { Text } from "../../../components/common/Text";
import type { SearchUser } from "../types";
import { SmallAvatar } from "./SmallAvatar";

interface SearchUserRowProps {
  item: SearchUser;
  isFriend: boolean;
  isLoading?: boolean;
  onOpenUserProfile?: (userId: number) => void;
  onSendRequest: (targetId: number, name: string) => void;
}

export function SearchUserRow({
  item,
  isFriend,
  isLoading,
  onOpenUserProfile,
  onSendRequest,
}: SearchUserRowProps) {
  const { colors } = useAppTheme();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: colors.surfaceSecondary,
      }}
    >
      <TouchableOpacity
        style={{ flex: 1, flexDirection: "row", alignItems: "center" }}
        activeOpacity={0.75}
        onPress={() => onOpenUserProfile?.(item.id)}
      >
        <SmallAvatar name={item.fullName} avatarUrl={item.avatarUrl} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>{item.fullName}</Text>
          {item.username ? (
            <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 2 }}>{item.username}</Text>
          ) : null}
        </View>
      </TouchableOpacity>

      {isFriend ? (
        <View
          style={{
            paddingHorizontal: 12,
            paddingVertical: 7,
            borderRadius: 8,
            backgroundColor: colors.successSoft,
          }}
        >
          <Text style={{ fontSize: 12, color: colors.success, fontWeight: "600" }}>Bạn bè</Text>
        </View>
      ) : (
        <TouchableOpacity
          onPress={() => onSendRequest(item.id, item.fullName)}
          disabled={Boolean(isLoading)}
          style={{
            paddingHorizontal: 12,
            paddingVertical: 7,
            borderRadius: 8,
            backgroundColor: colors.primary,
          }}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={colors.primaryForeground} />
          ) : (
            <Text style={{ fontSize: 12, color: colors.primaryForeground, fontWeight: "700" }}>+ Kết bạn</Text>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}
