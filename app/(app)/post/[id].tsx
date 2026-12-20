import React from "react";
import { useLocalSearchParams } from "expo-router";
import { PostCommentsScreen } from "../../../src/components/feed/PostCommentsScreen";
import { goBack } from "../../../src/navigation/routes";
import { useCurrentUser } from "../../../src/providers/SessionProvider";

export default function PostRoute() {
  const user = useCurrentUser();
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PostCommentsScreen postId={id} currentUserId={user.id} onBack={goBack} />;
}
