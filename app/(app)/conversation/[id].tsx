import React, { useCallback, useRef } from "react";
import { useFocusEffect, useLocalSearchParams, useNavigation } from "expo-router";
import { goBack, openPost, openUserProfile } from "../../../src/navigation/routes";
import { useCurrentUser } from "../../../src/providers/SessionProvider";
import { ConversationScreen } from "../../../src/screens/ConversationScreen";

export default function ConversationRoute() {
  const user = useCurrentUser();
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const navigationRef = useRef(navigation);
  navigationRef.current = navigation;
  const closedRef = useRef(false);
  const pendingRef = useRef(false);

  // Đóng đúng một lần, và chỉ khi chính màn này đang ở trên cùng (rời nhóm có thể báo hai lần,
  // hoặc bị xóa khỏi nhóm trong lúc đang xem hồ sơ phía trên).
  const close = useCallback(() => {
    if (closedRef.current) return;
    if (!navigationRef.current.isFocused()) {
      pendingRef.current = true;
      return;
    }
    closedRef.current = true;
    goBack();
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (pendingRef.current) close();
    }, [close]),
  );

  // key: mỗi hội thoại một bộ state riêng (tin nhắn, bản nháp, tin đang trả lời).
  return (
    <ConversationScreen
      key={id}
      user={user}
      conversationId={id}
      onBack={close}
      onOpenUserProfile={(userId) => openUserProfile(userId, user.id)}
      onOpenPost={openPost}
    />
  );
}
