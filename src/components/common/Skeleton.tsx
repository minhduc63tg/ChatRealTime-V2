import React, { useEffect, useRef } from "react";
import { Animated, View, type DimensionValue } from "react-native";
import { useAppTheme } from "../../theme";

interface SkeletonProps {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  style?: object;
}

/** Khối giữ chỗ nhấp nháy nhẹ trong lúc tải dữ liệu. */
export function Skeleton({ width = "100%", height = 14, radius = 8, style }: SkeletonProps) {
  const { colors } = useAppTheme();
  const opacity = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.55, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height, borderRadius: radius, backgroundColor: colors.surfaceSecondary, opacity }, style]}
    />
  );
}

/** Mẫu dòng danh sách: avatar tròn + 2 dòng chữ (danh sách chat, bạn bè, thông báo). */
export function SkeletonRow({ avatarSize = 44 }: { avatarSize?: number }) {
  return (
    <View className="flex-row items-center px-4 py-3">
      <Skeleton width={avatarSize} height={avatarSize} radius={avatarSize / 2} />
      <View className="flex-1 ml-3">
        <Skeleton width="55%" height={13} />
        <Skeleton width="85%" height={11} style={{ marginTop: 8 }} />
      </View>
    </View>
  );
}

/** Mẫu thẻ bài viết. */
export function SkeletonPost() {
  return (
    <View className="bg-surface rounded-3xl p-4 mb-3">
      <View className="flex-row items-center">
        <Skeleton width={40} height={40} radius={20} />
        <View className="ml-3 flex-1">
          <Skeleton width="40%" height={12} />
          <Skeleton width="25%" height={10} style={{ marginTop: 6 }} />
        </View>
      </View>
      <Skeleton width="100%" height={12} style={{ marginTop: 14 }} />
      <Skeleton width="80%" height={12} style={{ marginTop: 8 }} />
      <Skeleton width="100%" height={180} radius={18} style={{ marginTop: 14 }} />
    </View>
  );
}
