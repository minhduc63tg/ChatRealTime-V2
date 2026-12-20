import React from "react";
import { router, useLocalSearchParams } from "expo-router";
import { openPost, openUserProfile } from "../../../src/navigation/routes";
import { useCurrentUser } from "../../../src/providers/SessionProvider";
import { SearchScreen } from "../../../src/screens/SearchScreen";

export default function SearchRoute() {
  const user = useCurrentUser();
  const { q } = useLocalSearchParams<{ q?: string }>();

  return (
    <SearchScreen
      user={user}
      onOpenPost={openPost}
      onOpenUserProfile={(userId) => openUserProfile(userId, user.id)}
      onOpenAIChat={() => router.push("/ai-chat")}
      initialQuery={q}
      onQueryConsumed={() => router.setParams({ q: undefined })}
    />
  );
}
