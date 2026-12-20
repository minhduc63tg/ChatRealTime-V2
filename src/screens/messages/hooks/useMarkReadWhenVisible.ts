import { useCallback, useEffect, useRef } from "react";
import { AppState } from "react-native";
import { useFocusEffect } from "expo-router";
import { api } from "../../../lib/api";

/**
 * Đánh dấu đã đọc chỉ khi màn hội thoại đang được nhìn thấy (đang ở trên cùng và app đang mở).
 * Nếu chưa thấy thì để dành, quay lại mới gửi.
 */
export function useMarkReadWhenVisible(conversationId: string) {
  const focusedRef = useRef(false);
  const pendingRef = useRef(false);

  const flush = useCallback(() => {
    if (!pendingRef.current || !focusedRef.current || AppState.currentState !== "active") return;
    pendingRef.current = false;
    void api.markConversationRead(conversationId).catch(() => undefined);
  }, [conversationId]);

  useFocusEffect(
    useCallback(() => {
      focusedRef.current = true;
      flush();
      return () => {
        focusedRef.current = false;
      };
    }, [flush]),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener("change", flush);
    return () => subscription.remove();
  }, [flush]);

  return useCallback(() => {
    pendingRef.current = true;
    flush();
  }, [flush]);
}
