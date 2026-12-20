import React from "react";
import { Ionicons } from "@expo/vector-icons";
import type { StyleProp, TextStyle } from "react-native";
import { useAppTheme } from "../../theme";

type IoniconName = keyof typeof Ionicons.glyphMap;

/**
 * Tên icon theo ngữ nghĩa → [bản viền, bản tô đậm].
 * Muốn đổi bộ icon cho cả app thì chỉ sửa bảng này.
 */
const ICONS = {
  // Điều hướng chính
  feed: ["home-outline", "home"],
  explore: ["compass-outline", "compass"],
  chat: ["chatbubble-ellipses-outline", "chatbubble-ellipses"],
  friends: ["people-outline", "people"],
  profile: ["person-circle-outline", "person-circle"],
  bell: ["notifications-outline", "notifications"],
  admin: ["shield-checkmark-outline", "shield-checkmark"],
  // Thao tác chung
  search: ["search-outline", "search"],
  back: ["chevron-back", "chevron-back"],
  forward: ["chevron-forward", "chevron-forward"],
  down: ["chevron-down", "chevron-down"],
  close: ["close", "close"],
  add: ["add", "add"],
  addCircle: ["add-circle-outline", "add-circle"],
  more: ["ellipsis-horizontal", "ellipsis-horizontal"],
  moreVertical: ["ellipsis-vertical", "ellipsis-vertical"],
  check: ["checkmark", "checkmark"],
  checkCircle: ["checkmark-circle-outline", "checkmark-circle"],
  checkAll: ["checkmark-done", "checkmark-done"],
  edit: ["create-outline", "create"],
  trash: ["trash-outline", "trash"],
  refresh: ["refresh", "refresh"],
  settings: ["settings-outline", "settings"],
  logout: ["log-out-outline", "log-out"],
  info: ["information-circle-outline", "information-circle"],
  alert: ["alert-circle-outline", "alert-circle"],
  warning: ["warning-outline", "warning"],
  lock: ["lock-closed-outline", "lock-closed"],
  unlock: ["lock-open-outline", "lock-open"],
  eye: ["eye-outline", "eye"],
  eyeOff: ["eye-off-outline", "eye-off"],
  mail: ["mail-outline", "mail"],
  phone: ["phone-portrait-outline", "phone-portrait"],
  calendar: ["calendar-outline", "calendar"],
  time: ["time-outline", "time"],
  globe: ["earth-outline", "earth"],
  link: ["link-outline", "link"],
  copy: ["copy-outline", "copy"],
  download: ["download-outline", "download"],
  flag: ["flag-outline", "flag"],
  block: ["ban-outline", "ban"],
  // Mạng xã hội
  heart: ["heart-outline", "heart"],
  like: ["thumbs-up-outline", "thumbs-up"],
  comment: ["chatbubble-outline", "chatbubble"],
  share: ["arrow-redo-outline", "arrow-redo"],
  bookmark: ["bookmark-outline", "bookmark"],
  image: ["image-outline", "image"],
  images: ["images-outline", "images"],
  camera: ["camera-outline", "camera"],
  hashtag: ["pricetag-outline", "pricetag"],
  userAdd: ["person-add-outline", "person-add"],
  userRemove: ["person-remove-outline", "person-remove"],
  // Nhắn tin & gọi
  send: ["send", "send"],
  attach: ["attach", "attach"],
  document: ["document-text-outline", "document-text"],
  emoji: ["happy-outline", "happy"],
  reply: ["arrow-undo-outline", "arrow-undo"],
  pin: ["pin-outline", "pin"],
  recall: ["refresh-circle-outline", "refresh-circle"],
  call: ["call-outline", "call"],
  callEnd: ["call", "call"],
  video: ["videocam-outline", "videocam"],
  videoOff: ["videocam-off-outline", "videocam-off"],
  mic: ["mic-outline", "mic"],
  micOff: ["mic-off-outline", "mic-off"],
  speaker: ["volume-high-outline", "volume-high"],
  cameraSwitch: ["camera-reverse-outline", "camera-reverse"],
  mute: ["notifications-off-outline", "notifications-off"],
  // AI & giao diện
  ask: ["help-circle-outline", "help-circle"],
  music: ["musical-notes-outline", "musical-notes"],
  sparkles: ["sparkles-outline", "sparkles"],
  moon: ["moon-outline", "moon"],
  sun: ["sunny-outline", "sunny"],
  phoneTheme: ["phone-portrait-outline", "phone-portrait"],
} as const satisfies Record<string, readonly [IoniconName, IoniconName]>;

export type IconName = keyof typeof ICONS;

/**
 * true nếu chuỗi là tên icon hợp lệ (tên ngữ nghĩa hoặc tên Ionicons).
 * Dùng cho các prop `icon` còn nhận emoji cũ: emoji thì hiển thị dạng chữ, tên icon thì dùng <Icon>.
 */
export function isIconName(name: unknown): name is IconName | IoniconName {
  if (typeof name !== "string" || !name) return false;
  return name in ICONS || name in Ionicons.glyphMap;
}

type IconProps = {
  /** Tên ngữ nghĩa (khuyên dùng) hoặc tên Ionicons gốc. */
  name: IconName | IoniconName;
  size?: number;
  /** Mặc định: màu chữ chính của theme. */
  color?: string;
  /** Dùng bản tô đậm (ví dụ tab đang chọn). */
  active?: boolean;
  style?: StyleProp<TextStyle>;
};

export function Icon({ name, size = 22, color, active = false, style }: IconProps) {
  const { colors } = useAppTheme();
  const pair = (ICONS as Record<string, readonly [IoniconName, IoniconName]>)[name];
  const glyph: IoniconName = pair ? pair[active ? 1 : 0] : (name as IoniconName);
  return <Ionicons name={glyph} size={size} color={color ?? colors.foreground} style={style} />;
}
