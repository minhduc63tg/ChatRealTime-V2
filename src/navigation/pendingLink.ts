import { Linking } from "react-native";
import { router, type Href } from "expo-router";

const TABS = ["search", "messages", "friends", "profile", "admin", "mod"];
const SCREENS = ["conversation", "post", "user", "notifications", "settings", "ask", "ai-chat"];

/** Link đã mở app. Đọc ngay lúc nạp file, trước khi router chuyển sang /login và đổi URL trên web. */
export const initialUrl: Promise<string | null> = Linking.getInitialURL().catch(() => null);

/** URL → đường dẫn trong app (zchat://post/1 → /post/1). Trả null nếu không phải màn cần đăng nhập. */
export function appPathFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const rest = /^https?:/i.test(url)
    ? url.replace(/^https?:\/\/[^/?#]*/i, "")
    : url.includes("/--/")
      ? url.slice(url.indexOf("/--/") + 4) // Expo Go
      : url.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "");
  const path = `/${rest.replace(/^\/+/, "").split("#")[0]}`;
  const root = path.split(/[/?]/)[1];
  return TABS.includes(root) || SCREENS.includes(root) ? path : null;
}

/** Về Bảng tin sau khi đăng nhập, rồi mở link đang chờ lên trên (Back sẽ về Bảng tin). */
export function enterApp(path: string | null) {
  router.replace("/");
  if (!path) return;
  if (TABS.includes(path.split(/[/?]/)[1])) router.navigate(path as Href);
  else router.push(path as Href);
}
