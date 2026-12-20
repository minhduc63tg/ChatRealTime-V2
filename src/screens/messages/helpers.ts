import type { Conversation } from "../../types";

/** Tên hiển thị của hội thoại (chat 1-1 lấy tên người kia). */
export function resolveConvDisplayName(
  conv: Conversation | null | undefined,
  currentUserId: number,
): string {
  if (!conv) return "Tin nhắn";
  if (conv.isGroup) return conv.name || "Nhóm chat";

  const peer = (conv.members || []).find(
    (m) => Number(m.userId) !== Number(currentUserId),
  );
  if (peer?.fullName) return peer.fullName;

  const peerP = (conv.participants || []).find(
    (p) => Number(p.userId) !== Number(currentUserId),
  );
  if (peerP?.name) return peerP.name;

  return conv.name || "Cuộc trò chuyện";
}
