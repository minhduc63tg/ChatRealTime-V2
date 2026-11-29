import React, { useEffect, useState } from "react";
import { Image, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useAppTheme } from "../../theme";
import { getInitials } from "../../utils";
import { Text } from "./Text";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

interface AvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: AvatarSize;
  /** Hiện chấm xanh ở góc khi đang online. */
  online?: boolean;
  /** Viền gradient tím (ví dụ ảnh đại diện hồ sơ). */
  ring?: boolean;
}

const SIZES: Record<AvatarSize, { box: number; text: number; dot: number }> = {
  xs: { box: 24, text: 10, dot: 8 },
  sm: { box: 32, text: 12, dot: 10 },
  md: { box: 44, text: 16, dot: 12 },
  lg: { box: 64, text: 22, dot: 14 },
  xl: { box: 96, text: 32, dot: 18 },
};

/** Ảnh đại diện tròn; không có ảnh (hoặc ảnh lỗi) thì hiện chữ viết tắt trên nền gradient tím. */
export function Avatar({ name, avatarUrl, size = "md", online, ring }: AvatarProps) {
  const { colors } = useAppTheme();
  const { box, text, dot } = SIZES[size];
  const uri = String(avatarUrl || "").trim();
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [uri]);
  const showImage = Boolean(uri) && !failed;

  const ringWidth = ring ? Math.max(2, Math.round(box / 24)) : 0;
  const inner = box - ringWidth * 2 - (ring ? 2 : 0) * 2;

  const face = showImage ? (
    <Image
      source={{ uri }}
      style={{ width: inner, height: inner, borderRadius: inner / 2 }}
      resizeMode="cover"
      onError={() => setFailed(true)}
      accessibilityLabel={`Ảnh đại diện của ${name}`}
    />
  ) : (
    <LinearGradient
      colors={[colors.accentFrom, colors.accentTo]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ width: inner, height: inner, borderRadius: inner / 2, alignItems: "center", justifyContent: "center" }}
    >
      <Text className="text-white font-bold" style={{ fontSize: text * (inner / box) }}>
        {getInitials(name)}
      </Text>
    </LinearGradient>
  );

  return (
    <View style={{ width: box, height: box }}>
      {ring ? (
        <LinearGradient
          colors={[colors.accentFrom, colors.accentTo]}
          style={{ width: box, height: box, borderRadius: box / 2, alignItems: "center", justifyContent: "center" }}
        >
          <View
            className="bg-surface items-center justify-center"
            style={{ width: box - ringWidth * 2, height: box - ringWidth * 2, borderRadius: box / 2 }}
          >
            {face}
          </View>
        </LinearGradient>
      ) : (
        face
      )}
      {online ? (
        <View
          className="absolute bg-success border-2 border-surface rounded-full"
          style={{ width: dot, height: dot, right: 0, bottom: 0 }}
          accessibilityLabel="Đang hoạt động"
        />
      ) : null}
    </View>
  );
}
