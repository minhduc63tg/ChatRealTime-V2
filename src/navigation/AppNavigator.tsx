import React from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../theme";
import { Badge } from "../components/common/Badge";
import { Icon, type IconName } from "../components/common/Icon";
import { Text } from "../components/common/Text";

interface Tab {
  key: string;
  label: string;
  icon: IconName;
}

const BASE_TABS: Tab[] = [
  { key: "feed", label: "Bảng tin", icon: "feed" },
  { key: "search", label: "Khám phá", icon: "explore" },
  { key: "messages", label: "Tin nhắn", icon: "chat" },
  { key: "friends", label: "Bạn bè", icon: "friends" },
  { key: "profile", label: "Hồ sơ", icon: "profile" },
];

interface AppNavigatorProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  userRole?: string;
  /** Số hiển thị trên icon tab, theo key (ví dụ { messages: 3 }). */
  badges?: Partial<Record<string, number>>;
}

/**
 * Chiều cao thanh tab chưa tính safe area dưới (paddingTop 6 + nội dung 50).
 * Màn hình chừa chỗ bằng TAB_BAR_HEIGHT + Math.max(insets.bottom, 4) (khớp cách tính cũ 56 + ...).
 */
export const TAB_BAR_HEIGHT = 56;

export function AppNavigator({ activeTab, onTabChange, userRole, badges = {} }: AppNavigatorProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();

  const tabs: Tab[] = [...BASE_TABS];
  if (userRole === "admin") {
    tabs.push({ key: "admin", label: "Quản trị", icon: "admin" });
  } else if (userRole === "moderator") {
    tabs.push({ key: "mod", label: "Kiểm duyệt", icon: "admin" });
  }
  const compact = tabs.length > 5;

  return (
    <View
      className="absolute bottom-0 left-0 right-0 bg-surface border-t border-border flex-row"
      style={[
        { paddingTop: 6, paddingBottom: Math.max(insets.bottom, 4) },
        !isDark ? { shadowColor: colors.foreground, shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: -2 }, elevation: 8 } : null,
      ]}
      accessibilityRole="tablist"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.key;
        const color = isActive ? colors.primary : colors.mutedForeground;
        const badge = badges[tab.key];
        return (
          <Pressable
            key={tab.key}
            onPress={() => onTabChange(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={badge ? `${tab.label}, ${badge} chưa đọc` : tab.label}
            style={{ flex: 1 }}
          >
            <View className="items-center justify-center" style={{ height: TAB_BAR_HEIGHT - 6 }}>
              {/* Tab đang chọn: icon tô đậm trên nền viên thuốc tím nhạt. */}
              <View
                className={`items-center justify-center rounded-full ${isActive ? "bg-primary-soft" : ""}`}
                style={{ width: compact ? 48 : 56, height: 30 }}
              >
                <Icon name={tab.icon} active={isActive} size={compact ? 21 : 23} color={color} />
                {badge ? (
                  <View style={{ position: "absolute", top: -4, right: compact ? 4 : 8 }}>
                    <Badge count={badge} />
                  </View>
                ) : null}
              </View>
              <Text
                className={`${compact ? "text-[10px]" : "text-[11px]"} mt-1 ${isActive ? "font-semibold" : "font-medium"}`}
                style={{ color }}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
