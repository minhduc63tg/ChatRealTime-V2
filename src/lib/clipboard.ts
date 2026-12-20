import { Share } from "react-native";

/** Sao chép chữ. Trả false nếu bản app chưa có expo-clipboard (dev client cũ) → mở bảng chia sẻ thay thế. */
export async function copyText(text: string): Promise<boolean> {
  try {
    const Clipboard = await import("expo-clipboard");
    return await Clipboard.setStringAsync(text);
  } catch {
    await Share.share({ message: text }).catch(() => undefined);
    return false;
  }
}
