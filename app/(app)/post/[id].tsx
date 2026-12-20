import React from "react";
import { router, useLocalSearchParams } from "expo-router";
import { goBack } from "../../../src/navigation/routes";
import { useCurrentUser } from "../../../src/providers/SessionProvider";
import { PostScreen } from "../../../src/screens/PostScreen";

export default function PostRoute() {
  const user = useCurrentUser();
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <PostScreen
      user={user}
      postId={id}
      onBack={goBack}
      onHashtagPress={(tag) => router.dismissTo({ pathname: "/search", params: { q: tag } })}
    />
  );
}
