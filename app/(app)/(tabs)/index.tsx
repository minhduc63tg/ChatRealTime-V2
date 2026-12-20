import React from "react";
import { router } from "expo-router";
import { openPost } from "../../../src/navigation/routes";
import { useCurrentUser, useSession } from "../../../src/providers/SessionProvider";
import { useUnread } from "../../../src/providers/UnreadProvider";
import { FeedScreen } from "../../../src/screens/FeedScreen";

export default function FeedRoute() {
  const user = useCurrentUser();
  const { logout } = useSession();
  const unread = useUnread();

  return (
    <FeedScreen
      user={user}
      onOpenPost={openPost}
      onLogout={logout}
      onOpenAIChat={() => router.push("/ai-chat")}
      onOpenNotifications={() => router.push("/notifications")}
      notificationCount={unread.notifications}
      onHashtagPress={(tag) => router.navigate({ pathname: "/search", params: { q: tag } })}
    />
  );
}
