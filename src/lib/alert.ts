import { Alert as NativeAlert, Platform, type AlertButton } from "react-native";

export type Dialog = { id: number; title: string; message?: string; buttons: AlertButton[] };

let queue: Dialog[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

function setQueue(next: Dialog[]) {
  queue = next;
  listeners.forEach((listener) => listener());
}

/** Nguồn dữ liệu cho DialogHost. */
export const dialogStore = {
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getCurrent: (): Dialog | null => queue[0] ?? null,
  close: (id: number) => setQueue(queue.filter((dialog) => dialog.id !== id)),
};

/**
 * Dùng thay Alert của react-native, cùng cách gọi.
 * - Web: react-native-web để Alert.alert rỗng nên hộp thoại không hiện → vẽ bằng DialogHost.
 * - Android: hộp thoại hệ thống chỉ có tối đa 3 nút, nút thừa bị mất → nhiều hơn 3 cũng dùng DialogHost.
 * - Còn lại: hộp thoại hệ thống.
 */
export const Alert = {
  alert(title: string, message?: string, buttons?: AlertButton[]) {
    const useHost = Platform.OS === "web" || (Platform.OS === "android" && (buttons?.length ?? 0) > 3);
    if (!useHost) {
      NativeAlert.alert(title, message, buttons);
      return;
    }
    setQueue([...queue, { id: nextId++, title, message, buttons: buttons?.length ? buttons : [{ text: "OK" }] }]);
  },
  /** Chỉ có trên iOS. */
  prompt: NativeAlert.prompt,
};
