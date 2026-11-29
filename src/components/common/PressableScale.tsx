import React, { useRef } from "react";
import { Animated, Pressable, View, type PressableProps, type StyleProp, type ViewStyle } from "react-native";

type PressableScaleProps = Omit<PressableProps, "style"> & {
  /** Style của vùng bấm ngoài cùng (alignSelf, flex...). */
  hostStyle?: StyleProp<ViewStyle>;
  /** Style lớp ngoài (bóng đổ, margin, opacity...). Lớp này được scale khi nhấn. */
  style?: StyleProp<ViewStyle>;
  /** className + style cho lớp trong (nền, bo góc, overflow, padding...). */
  className?: string;
  contentStyle?: StyleProp<ViewStyle>;
  /** Tỉ lệ thu nhỏ khi nhấn (mặc định 0.97). */
  scaleTo?: number;
  children?: React.ReactNode;
};

/**
 * Vùng bấm có hiệu ứng thu nhỏ nhẹ khi nhấn (Animated của React Native, native driver → chạy trên Expo Go).
 * Tách 2 lớp: Animated.View ngoài chỉ để scale + bóng, View trong nhận className
 * (NativeWind xử lý className trên View thường; overflow-hidden ở lớp trong không cắt mất bóng).
 */
export function PressableScale({
  hostStyle,
  style,
  className,
  contentStyle,
  scaleTo = 0.97,
  children,
  onPressIn,
  onPressOut,
  disabled,
  ...rest
}: PressableScaleProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const animate = (toValue: number) =>
    Animated.spring(scale, { toValue, useNativeDriver: true, speed: 40, bounciness: 0 }).start();

  return (
    <Pressable
      {...rest}
      style={hostStyle}
      disabled={disabled}
      onPressIn={(event) => {
        if (!disabled) animate(scaleTo);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        animate(1);
        onPressOut?.(event);
      }}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>
        <View className={className} style={contentStyle}>
          {children}
        </View>
      </Animated.View>
    </Pressable>
  );
}
