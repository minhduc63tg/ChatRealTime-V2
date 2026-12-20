import { Platform, Share } from "react-native";
import { File, Paths } from "expo-file-system";
import { Alert } from "./alert";
import { copyText } from "./clipboard";
import { normalizeServiceUrl } from "./service-url";

/** Địa chỉ bản web: dùng cho liên kết chia sẻ và ảnh story (web dựng ảnh). */
const WEB_URL = normalizeServiceUrl(process.env.EXPO_PUBLIC_WEB_URL, "http://10.0.2.2:3000");

export const profileWebUrl = (username: string) => `${WEB_URL}/@${username}`;

/** Trình duyệt máy tính thường không có bảng chia sẻ → sao chép liên kết. */
async function shareText(message: string, url: string) {
  if (Platform.OS === "web" && !navigator.share) {
    if (await copyText(url)) Alert.alert("Đã sao chép liên kết", url);
    return;
  }
  await Share.share({ message });
}

export async function shareProfileLink(username: string) {
  const url = profileWebUrl(username);
  await shareText(`Hỏi mình ẩn danh: ${url}`, url);
}

/**
 * Mở bảng chia sẻ với ảnh dọc 1080×1920 của câu hỏi – trả lời.
 * Không tải được ảnh (bản web chưa chạy, app chưa build lại với expo-sharing) → chia sẻ liên kết.
 * Trả về cách đã chia sẻ để màn hình báo cho người dùng.
 */
export async function shareAnswer(username: string, questionId: string): Promise<"image" | "link"> {
  const url = `${profileWebUrl(username)}/q/${questionId}`;
  try {
    // Nạp khi cần: bản dev client cũ chưa có native module này sẽ ném lỗi ngay lúc import.
    const Sharing = await import("expo-sharing");
    if (!(await Sharing.isAvailableAsync())) throw new Error("Thiết bị không hỗ trợ chia sẻ tệp");
    const file = await File.downloadFileAsync(`${url}/story-image`, new File(Paths.cache, `zchat-${questionId}.png`), { idempotent: true });
    await Sharing.shareAsync(file.uri, { mimeType: "image/png", UTI: "public.png", dialogTitle: "Đăng story" });
    return "image";
  } catch (error) {
    console.log("[share] Không chia sẻ được ảnh:", error instanceof Error ? error.message : error);
    await shareText(url, url);
    return "link";
  }
}
