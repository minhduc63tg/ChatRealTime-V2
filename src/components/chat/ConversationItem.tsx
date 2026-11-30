import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useAppTheme } from "../../theme";
import { Text } from "../common/Text";
import { Avatar } from "../common/Avatar";
import { Icon } from "../common/Icon";
import type { Conversation } from "../../types";
import { formatTime } from "../../utils";

interface ConversationItemProps {
  conversation: Conversation;
  onPress: () => void;
  displayName?: string;
}

/** Dòng hội thoại: avatar, tên, tin cuối, giờ; in đậm + badge khi có tin chưa đọc. */
export function ConversationItem({ conversation, onPress, displayName }: ConversationItemProps) {
  const { colors } = useAppTheme();
  const name = displayName ?? conversation.name ?? "Cuộc trò chuyện";
  const unread = Number(conversation.unreadCount || 0);
  const hasUnread = unread > 0;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${name}${hasUnread ? `, ${unread} tin chưa đọc` : ""}`}
      style={({ pressed }) => ({ backgroundColor: pressed ? colors.surfaceSecondary : colors.surface })}
    >
      <View className="flex-row items-center px-4" style={{ minHeight: 76 }}>
        <Avatar name={name || "G"} avatarUrl={conversation.avatarUrl} size="md" />
        <View className="flex-1 ml-3 py-3" style={{ borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }}>
          <View className="flex-row items-center">
            <Text
              className={`flex-1 text-[15px] ${hasUnread ? "font-bold text-foreground" : "font-semibold text-foreground"}`}
              numberOfLines={1}
            >
              {name}
            </Text>
            {conversation.lastMessageAt ? (
              <Text className={`text-xs ml-2 ${hasUnread ? "text-primary font-semibold" : "text-muted-foreground"}`}>
                {formatTime(conversation.lastMessageAt)}
              </Text>
            ) : null}
          </View>
          <View className="flex-row items-center mt-1">
            {conversation.isGroup ? <Icon name="friends" size={13} color={colors.mutedForeground} style={{ marginRight: 4 }} /> : null}
            <Text
              className={`flex-1 text-[13px] ${hasUnread ? "text-foreground font-medium" : "text-muted-foreground"}`}
              numberOfLines={1}
            >
              {conversation.lastMessage || "Chưa có tin nhắn"}
            </Text>
            {conversation.isMuted ? <Icon name="mute" size={14} color={colors.mutedForeground} style={{ marginLeft: 6 }} /> : null}
            {conversation.isPinned ? <Icon name="pin" active size={14} color={colors.mutedForeground} style={{ marginLeft: 6 }} /> : null}
            {hasUnread ? (
              <View className="bg-primary rounded-full items-center justify-center px-1.5 ml-2" style={{ minWidth: 20, height: 20 }}>
                <Text className="text-primary-foreground text-[11px] font-bold">{unread > 99 ? "99+" : unread}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </Pressable>
  );
}
