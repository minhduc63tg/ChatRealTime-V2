import { useCallback, useEffect, useRef, useState } from "react";
import { api, authStore, getSocket } from "../lib";

export type UnreadCounts = { messages: number; notifications: number };

const REFRESH_EVENTS = [
  "message:new",
  "conversation:updated",
  "conversation:seen",
  "conversation:members",
  "notification:new",
  "notification:updated",
  "notification:all-read",
  "notification:deleted",
];

/**
 * Số tin nhắn và thông báo chưa đọc cho badge ở thanh tab / header.
 * Tải lại khi socket báo có thay đổi (gom lại 800ms để không gọi API liên tục) và khi `refreshKey` đổi.
 */
export function useUnreadCounts(enabled: boolean, refreshKey?: unknown): UnreadCounts {
  const [counts, setCounts] = useState<UnreadCounts>({ messages: 0, notifications: 0 });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    try {
      const [conversations, notifications] = await Promise.all([
        api.listConversations().catch(() => null),
        api.notifications().catch(() => null),
      ]);
      setCounts((prev) => ({
        messages: conversations
          ? conversations.conversations.reduce((sum, item) => sum + Number(item.unreadCount || 0), 0)
          : prev.messages,
        notifications: notifications
          ? notifications.notifications.filter((item) => !item.isRead).length
          : prev.notifications,
      }));
    } catch {
      /* giữ số cũ */
    }
  }, []);

  const scheduleLoad = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => void load(), 800);
  }, [load]);

  useEffect(() => {
    if (!enabled) {
      setCounts({ messages: 0, notifications: 0 });
      return;
    }
    scheduleLoad();
  }, [enabled, refreshKey, scheduleLoad]);

  useEffect(() => {
    if (!enabled) return;
    const token = authStore.getTokens()?.accessToken;
    if (!token) return;
    const socket = getSocket(token);
    REFRESH_EVENTS.forEach((event) => socket.on(event, scheduleLoad));
    return () => {
      REFRESH_EVENTS.forEach((event) => socket.off(event, scheduleLoad));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [enabled, scheduleLoad]);

  return counts;
}
