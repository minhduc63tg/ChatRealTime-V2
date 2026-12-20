import { Alert } from "react-native";
import { router } from "expo-router";
import { api } from "../lib";
import type { PushTarget } from "../lib/push";

/** Quay lại màn trước; nếu mở thẳng từ link thì về Bảng tin. */
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}

export const openPost = (postId: string) => router.push({ pathname: "/post/[id]", params: { id: postId } });

export const openConversation = (conversationId: string) =>
  router.push({ pathname: "/conversation/[id]", params: { id: conversationId } });

export function openUserProfile(userId: number, selfId: number) {
  // Hồ sơ của mình là một tab: gỡ các màn phía trên rồi chuyển tab.
  if (userId === selfId) router.dismissTo("/profile");
  else router.push({ pathname: "/user/[id]", params: { id: String(userId) } });
}

export async function openDirectMessage(userId: number) {
  try {
    const res = await api.createDirectConversation(userId);
    openConversation(res.conversation.id);
  } catch (err) {
    Alert.alert("Không thể tạo hội thoại", err instanceof Error ? err.message : "Vui lòng thử lại");
  }
}

export function openPushTarget(target: PushTarget) {
  if (target.kind === "post") openPost(target.postId);
  else if (target.kind === "conversation") openConversation(target.conversationId);
  else if (target.kind === "friends") router.dismissTo("/friends");
  else if (target.kind === "ask") router.push("/ask");
  else router.push("/notifications");
}
