import React, { useSyncExternalStore } from "react";
import { Modal, Pressable, ScrollView, View, type AlertButton } from "react-native";
import { dialogStore } from "../../lib/alert";
import { Text } from "./Text";

/** Vẽ hộp thoại của lib/alert (web, và Android khi có hơn 3 nút). Đặt một lần ở layout gốc. */
export function DialogHost() {
  const dialog = useSyncExternalStore(dialogStore.subscribe, dialogStore.getCurrent, dialogStore.getCurrent);
  if (!dialog) return null;

  const press = (button: AlertButton) => {
    dialogStore.close(dialog.id);
    button.onPress?.();
  };
  const cancel = dialog.buttons.find((button) => button.style === "cancel");
  // Phím Back/Esc: như bấm Hủy; chỉ có một nút thì như bấm nút đó.
  const dismiss = () => {
    const button = cancel ?? (dialog.buttons.length === 1 ? dialog.buttons[0] : undefined);
    if (button) press(button);
  };
  const stacked = dialog.buttons.length > 2;
  // Xếp dọc thì Hủy nằm cuối.
  const buttons = stacked && cancel ? [...dialog.buttons.filter((button) => button !== cancel), cancel] : dialog.buttons;

  return (
    <Modal key={dialog.id} visible transparent animationType="fade" statusBarTranslucent onRequestClose={dismiss}>
      <View className="flex-1 bg-overlay items-center justify-center px-6">
        <View
          className="w-full rounded-2xl bg-surface-elevated border border-border p-5"
          style={{ maxWidth: 400, maxHeight: "80%" }}
          accessibilityRole="alert"
          accessibilityViewIsModal
        >
          <Text className="text-base font-bold text-foreground text-center">{dialog.title}</Text>
          {dialog.message ? (
            <Text className="text-sm text-muted-foreground text-center mt-1.5">{dialog.message}</Text>
          ) : null}
          <ScrollView bounces={false} style={{ flexGrow: 0, marginTop: 16 }}>
            <View className={stacked ? "gap-2" : "flex-row gap-3"}>
              {buttons.map((button, index) => {
                const tone =
                  button.style === "destructive"
                    ? { box: "bg-danger-soft", text: "text-danger" }
                    : button.style === "cancel"
                      ? { box: "bg-surface-secondary", text: "text-muted-foreground" }
                      : { box: "bg-primary-soft", text: "text-primary" };
                return (
                  <Pressable
                    key={`${index}-${button.text}`}
                    onPress={() => press(button)}
                    accessibilityRole="button"
                    style={({ pressed }) => ({ flex: stacked ? undefined : 1, opacity: pressed ? 0.7 : 1 })}
                  >
                    <View className={`h-11 rounded-xl items-center justify-center px-3 ${tone.box}`}>
                      <Text className={`text-sm font-semibold ${tone.text}`} numberOfLines={1}>
                        {button.text || "OK"}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
