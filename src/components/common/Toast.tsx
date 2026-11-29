import React, { useEffect, useRef } from "react";
import { Animated, View } from "react-native";
import { useAppTheme } from "../../theme";
import { Icon, type IconName } from "./Icon";
import { Text } from "./Text";

interface ToastProps {
  message: string;
  type?: "success" | "error" | "info";
  visible: boolean;
  onHide?: () => void;
  duration?: number;
}

const STYLE: Record<NonNullable<ToastProps["type"]>, { box: string; text: string; icon: IconName }> = {
  success: { box: "bg-success-soft", text: "text-success", icon: "checkCircle" },
  error: { box: "bg-danger-soft", text: "text-danger", icon: "alert" },
  info: { box: "bg-primary-soft", text: "text-primary", icon: "info" },
};

/** Thông báo ngắn tự ẩn. */
export function Toast({ message, type = "info", visible, onHide, duration = 3000 }: ToastProps) {
  const { colors } = useAppTheme();
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    const animation = Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
      Animated.delay(duration),
      Animated.timing(opacity, { toValue: 0, duration: 220, useNativeDriver: true }),
    ]);
    animation.start(() => onHide?.());
    return () => animation.stop();
  }, [visible, duration, onHide, opacity]);

  if (!visible) return null;
  const style = STYLE[type];
  const iconColor = { success: colors.success, error: colors.danger, info: colors.primary }[type];

  return (
    <Animated.View style={{ opacity }} accessibilityLiveRegion="polite">
      <View className={`mx-4 mb-3 rounded-2xl px-4 py-3 flex-row items-center ${style.box}`}>
        <Icon name={style.icon} size={18} color={iconColor} style={{ marginRight: 8 }} />
        <Text className={`text-sm font-medium flex-1 ${style.text}`}>{message}</Text>
      </View>
    </Animated.View>
  );
}
