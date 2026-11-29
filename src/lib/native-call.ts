import { NativeModules } from "react-native";

/**
 * react-native-webrtc và react-native-incall-manager là native module, KHÔNG có trong Expo Go.
 * Import thẳng sẽ làm app crash ngay khi mở trên Expo Go, nên chỉ nạp (require) khi native module tồn tại.
 * - Expo Go: gọi điện bị tắt, phần còn lại của app chạy bình thường.
 * - Development build (expo run:android / eas build --profile development): gọi điện hoạt động.
 */
export const isCallSupported = Boolean(NativeModules.WebRTCModule);

export const CALL_UNSUPPORTED_MESSAGE =
  "Gọi thoại/video cần bản development build. Expo Go không hỗ trợ WebRTC.";

type WebRTCModule = typeof import("react-native-webrtc");

let webrtcModule: WebRTCModule | null = null;

/** Trả về module react-native-webrtc; ném lỗi rõ ràng nếu đang chạy trong Expo Go. */
export function requireWebRTC(): WebRTCModule {
  if (!isCallSupported) throw new Error(CALL_UNSUPPORTED_MESSAGE);
  if (!webrtcModule) {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    webrtcModule = require("react-native-webrtc") as WebRTCModule;
  }
  return webrtcModule;
}

type InCallManagerLike = {
  start: (options?: { media?: "audio" | "video" }) => void;
  stop: () => void;
  setForceSpeakerphoneOn: (on: boolean) => void;
};

const noopInCallManager: InCallManagerLike = {
  start: () => undefined,
  stop: () => undefined,
  setForceSpeakerphoneOn: () => undefined,
};

let inCallManager: InCallManagerLike | null = null;

/** InCallManager thật khi có native module, ngược lại là bản rỗng (không làm gì). */
export function getInCallManager(): InCallManagerLike {
  if (inCallManager) return inCallManager;
  if (!NativeModules.InCallManager) {
    inCallManager = noopInCallManager;
    return inCallManager;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require("react-native-incall-manager");
    inCallManager = (mod?.default ?? mod) as InCallManagerLike;
  } catch {
    inCallManager = noopInCallManager;
  }
  return inCallManager;
}
