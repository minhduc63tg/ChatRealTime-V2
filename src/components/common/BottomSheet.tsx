import React, { useEffect, useRef, useState } from "react";
import { Animated, Dimensions, Modal, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../../theme";
import { Icon, type IconName } from "./Icon";
import { Text } from "./Text";

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children?: React.ReactNode;
  /** Chiều cao tối đa theo tỉ lệ màn hình (mặc định 0.85). */
  maxHeightRatio?: number;
}

/** Tấm trượt từ dưới lên, nền mờ phía sau; chạm nền hoặc nút back Android để đóng. */
export function BottomSheet({ visible, onClose, title, subtitle, children, maxHeightRatio = 0.85 }: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const screenHeight = Dimensions.get("window").height;
  const translateY = useRef(new Animated.Value(screenHeight)).current;
  const backdrop = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.parallel([
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true, damping: 22, stiffness: 220, mass: 0.9 }),
        Animated.timing(backdrop, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();
    } else if (mounted) {
      Animated.parallel([
        Animated.timing(translateY, { toValue: screenHeight, duration: 200, useNativeDriver: true }),
        Animated.timing(backdrop, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start(() => setMounted(false));
    }
  }, [visible, mounted, translateY, backdrop, screenHeight]);

  if (!mounted) return null;

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: "flex-end" }}>
        <Animated.View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.overlay, opacity: backdrop }}>
          <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityRole="button" accessibilityLabel="Đóng" />
        </Animated.View>
        <Animated.View style={{ transform: [{ translateY }], maxHeight: screenHeight * maxHeightRatio }}>
          <View
            className="bg-surface-elevated rounded-t-3xl"
            style={{ paddingBottom: Math.max(insets.bottom, 12), maxHeight: screenHeight * maxHeightRatio }}
          >
            <View className="items-center pt-2.5 pb-1">
              <View className="w-10 h-1.5 rounded-full bg-border" />
            </View>
            {title ? (
              <View className="px-5 pt-2 pb-3">
                <Text className="text-lg font-bold text-foreground">{title}</Text>
                {subtitle ? <Text className="text-sm text-muted-foreground mt-0.5">{subtitle}</Text> : null}
              </View>
            ) : null}
            <ScrollView bounces={false} keyboardShouldPersistTaps="handled">
              {children}
            </ScrollView>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

export type ActionSheetItem = {
  label: string;
  icon?: IconName;
  onPress: () => void;
  destructive?: boolean;
  disabled?: boolean;
};

interface ActionSheetProps extends Omit<BottomSheetProps, "children"> {
  actions: ActionSheetItem[];
}

/** Menu hành động dạng danh sách (thay cho Alert nhiều lựa chọn). Tự đóng sau khi chọn. */
export function ActionSheet({ actions, onClose, ...sheet }: ActionSheetProps) {
  const { colors } = useAppTheme();
  return (
    <BottomSheet {...sheet} onClose={onClose}>
      <View className="px-3 pb-2">
        {actions.map((action) => {
          const color = action.destructive ? colors.danger : colors.foreground;
          return (
            <Pressable
              key={action.label}
              disabled={action.disabled}
              onPress={() => {
                onClose();
                // Chờ tấm trượt đóng xong (200ms): trên iOS, Alert/Modal mở khi Modal cũ đang đóng sẽ bị tắt theo.
                setTimeout(action.onPress, 280);
              }}
              accessibilityRole="button"
              style={({ pressed }) => ({ opacity: action.disabled ? 0.45 : pressed ? 0.6 : 1 })}
            >
              <View className="flex-row items-center px-3 rounded-2xl" style={{ height: 52 }}>
                {action.icon ? (
                  <View
                    className={`w-9 h-9 rounded-full items-center justify-center mr-3 ${action.destructive ? "bg-danger-soft" : "bg-surface-secondary"}`}
                  >
                    <Icon name={action.icon} size={18} color={color} />
                  </View>
                ) : null}
                <Text className={`text-[15px] font-medium ${action.destructive ? "text-danger" : "text-foreground"}`}>
                  {action.label}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </BottomSheet>
  );
}
