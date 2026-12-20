import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import { api } from "./api";

/**
 * Push notification (G0): đăng ký Expo push token với backend (POST /api/social/push-tokens),
 * hủy khi đăng xuất, và mở đúng màn khi bấm vào thông báo.
 *
 * Lưu ý: Expo Go trên Android (SDK 53+) không nhận push từ xa → cần dev build (expo-dev-client).
 * Android cần cấu hình FCM cho project EAS; thiếu cấu hình thì bỏ qua êm, không làm app lỗi.
 */
let currentToken: string | null = null;

// App đang mở: tin nhắn đã cập nhật realtime qua socket → không hiện banner trùng; loại khác vẫn hiện.
Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const type = String((notification.request.content.data as any)?.type || "");
    const quiet = type === "message";
    return {
      shouldShowBanner: !quiet,
      shouldShowList: true,
      shouldPlaySound: !quiet,
      shouldSetBadge: false,
    };
  },
});

export async function registerForPush(): Promise<string | null> {
  try {
    if (!Device.isDevice) return null; // emulator/simulator không có push token thật
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "Thông báo",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 200, 120, 200],
        lightColor: "#7C3AED",
      });
    }
    const existing = await Notifications.getPermissionsAsync();
    let status = existing.status;
    if (status !== "granted") {
      status = (await Notifications.requestPermissionsAsync()).status;
    }
    if (status !== "granted") return null;

    const projectId =
      (Constants.expoConfig?.extra as any)?.eas?.projectId || (Constants as any).easConfig?.projectId;
    const { data: token } = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    if (!token) return null;
    await api.registerPushToken(token, Platform.OS);
    currentToken = token;
    return token;
  } catch (error) {
    console.log("[push] Không đăng ký được push:", error instanceof Error ? error.message : error);
    return null;
  }
}

/** Gọi TRƯỚC khi xóa phiên đăng nhập (cần access token để gọi API). */
export async function unregisterPush() {
  const token = currentToken;
  currentToken = null;
  if (!token) return;
  try {
    await api.unregisterPushToken(token);
  } catch {
    /* bỏ qua: token sẽ tự bị xóa khi backend nhận DeviceNotRegistered */
  }
}

export type PushTarget =
  | { kind: "post"; postId: string; openComments: boolean }
  | { kind: "conversation"; conversationId: string }
  | { kind: "friends" }
  | { kind: "ask" }
  | { kind: "notifications" };

/** Từ dữ liệu push → màn cần mở. */
export function targetFromPushData(data: Record<string, any> | undefined | null): PushTarget {
  const type = String(data?.type || "");
  if (data?.postId) return { kind: "post", postId: String(data.postId), openComments: type === "comment" };
  if (data?.conversationId) return { kind: "conversation", conversationId: String(data.conversationId) };
  if (type.startsWith("friend")) return { kind: "friends" };
  if (type === "ask_question") return { kind: "ask" };
  return { kind: "notifications" };
}

/**
 * Thông báo đã mở màn rồi. Cần nhớ vì lần bấm cuối vẫn được trả lại khi đăng nhập lại,
 * và lúc mở app từ thông báo thì cả listener lẫn getLastNotificationResponseAsync cùng báo.
 */
const handledNotificationIds = new Set<string>();

/** Lắng nghe người dùng bấm vào thông báo (kể cả khi app được mở từ thông báo). Trả hàm hủy. */
export function onPushOpened(handler: (target: PushTarget) => void): () => void {
  const open = (response: Notifications.NotificationResponse) => {
    const { identifier, content } = response.notification.request;
    if (handledNotificationIds.has(identifier)) return;
    handledNotificationIds.add(identifier);
    handler(targetFromPushData(content.data as any));
  };

  const subscription = Notifications.addNotificationResponseReceivedListener(open);
  void Notifications.getLastNotificationResponseAsync()
    .then((response) => {
      if (response) open(response);
    })
    .catch(() => undefined);
  return () => subscription.remove();
}
