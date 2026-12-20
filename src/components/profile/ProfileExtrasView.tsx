import React from "react";
import { Linking, Pressable, View } from "react-native";
import { useAppTheme } from "../../theme";
import type { ProfileExtras } from "../../types";
import { Icon } from "../common/Icon";
import { Text } from "../common/Text";

const hostOf = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, "").split(/[/?#]/)[0];

/** Tiểu sử, đang nghe, liên kết của một hồ sơ. Luôn hiện tên miền thật dưới tiêu đề liên kết. */
export function ProfileExtrasView({ extras }: { extras: Pick<ProfileExtras, "bio" | "nowPlaying" | "profileLinks"> }) {
  const { colors } = useAppTheme();
  if (!extras.bio && !extras.nowPlaying && !extras.profileLinks.length) return null;
  return (
    <View className="self-stretch mt-3">
      {extras.bio ? <Text className="text-sm text-foreground text-center leading-5">{extras.bio}</Text> : null}
      {extras.nowPlaying ? (
        <View className="flex-row items-center justify-center mt-2" accessible accessibilityLabel={`Đang nghe ${extras.nowPlaying}`}>
          <Icon name="music" size={14} color={colors.primary} style={{ marginRight: 5 }} />
          <Text className="text-xs text-muted-foreground" numberOfLines={1} style={{ flexShrink: 1 }}>
            {extras.nowPlaying}
          </Text>
        </View>
      ) : null}
      {extras.profileLinks.map((link) => (
        <Pressable
          key={link.url + link.title}
          accessibilityRole="link"
          accessibilityLabel={`${link.title}, ${hostOf(link.url)}`}
          onPress={() => void Linking.openURL(link.url).catch(() => undefined)}
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
        >
          <View className="flex-row items-center rounded-2xl border border-border px-4 py-2.5 mt-2">
            <Icon name="link" size={18} color={colors.primary} style={{ marginRight: 10 }} />
            <View className="flex-1">
              <Text className="text-sm font-semibold text-foreground" numberOfLines={1}>
                {link.title}
              </Text>
              <Text className="text-xs text-muted-foreground" numberOfLines={1}>
                {hostOf(link.url)}
              </Text>
            </View>
          </View>
        </Pressable>
      ))}
    </View>
  );
}
