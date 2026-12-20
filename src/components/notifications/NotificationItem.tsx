import React from "react";
import { Pressable, View } from "react-native";
import { useAppTheme, type ThemeColors } from "../../theme";
import { Text } from "../common/Text";
import { Icon, type IconName } from "../common/Icon";
import type { Notification } from "../../types";
import { formatTime } from "../../utils";

interface NotificationItemProps {
  notification: Notification;
  onPress?: () => void;
}

/** Icon + tông màu theo loại thông báo. */
function visualFor(type: string | undefined, colors: ThemeColors): { icon: IconName; color: string; bg: string } {
  switch (String(type || "")) {
    case "message":
      return { icon: "chat", color: colors.primary, bg: "bg-primary-soft" };
    case "like":
      return { icon: "heart", color: colors.danger, bg: "bg-danger-soft" };
    case "comment":
      return { icon: "comment", color: colors.primary, bg: "bg-primary-soft" };
    case "friend-request":
      return { icon: "userAdd", color: colors.success, bg: "bg-success-soft" };
    case "friend-accepted":
      return { icon: "friends", color: colors.success, bg: "bg-success-soft" };
    case "call_missed":
      return { icon: "call", color: colors.danger, bg: "bg-danger-soft" };
    case "ask_question":
      return { icon: "ask", color: colors.primary, bg: "bg-primary-soft" };
    case "moderation":
      return { icon: "admin", color: colors.warning, bg: "bg-warning-soft" };
    default:
      return { icon: "bell", color: colors.primary, bg: "bg-primary-soft" };
  }
}

/** Dòng thông báo: icon theo loại, nền tím nhạt + chấm khi chưa đọc. */
export function NotificationItem({ notification, onPress }: NotificationItemProps) {
  const { colors } = useAppTheme();
  const isRead = Boolean(notification.isRead ?? notification.is_read);
  const visual = visualFor(notification.type, colors);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${isRead ? "" : "Chưa đọc, "}${notification.title}`}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      <View className={`flex-row items-start px-4 py-3.5 rounded-2xl ${isRead ? "" : "bg-primary-soft/50"}`}>
        <View className={`w-11 h-11 rounded-full items-center justify-center mr-3 ${visual.bg}`}>
          <Icon name={visual.icon} active size={20} color={visual.color} />
        </View>
        <View className="flex-1">
          <Text className={`text-[15px] text-foreground ${isRead ? "font-medium" : "font-bold"}`} numberOfLines={2}>
            {notification.title}
          </Text>
          {notification.body ? (
            <Text className="text-muted-foreground text-[13px] mt-0.5" numberOfLines={2}>
              {notification.body}
            </Text>
          ) : null}
          <Text className={`text-xs mt-1 ${isRead ? "text-muted-foreground" : "text-primary font-semibold"}`}>
            {formatTime(notification.createdAt)}
          </Text>
        </View>
        {!isRead ? <View className="w-2.5 h-2.5 rounded-full bg-primary mt-2 ml-2" /> : null}
      </View>
    </Pressable>
  );
}
