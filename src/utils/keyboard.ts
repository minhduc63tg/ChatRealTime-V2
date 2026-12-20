import { Keyboard, Platform } from "react-native";

/**
 * Ẩn bàn phím khi chạm ra ngoài ô nhập, dùng cho onPress của lớp bọc.
 * Trên web, click vào chính ô nhập cũng lan tới lớp bọc nên Keyboard.dismiss làm ô mất focus, không gõ được.
 * Trình duyệt đã tự bỏ focus khi click ra ngoài nên không cần làm gì.
 */
export function dismissKeyboard() {
  if (Platform.OS !== "web") Keyboard.dismiss();
}
