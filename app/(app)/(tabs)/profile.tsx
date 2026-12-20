import React from "react";
import { router } from "expo-router";
import { openPost } from "../../../src/navigation/routes";
import { useCurrentUser } from "../../../src/providers/SessionProvider";
import { MyProfileScreen } from "../../../src/screens/MyProfileScreen";

export default function ProfileRoute() {
  const user = useCurrentUser();
  return (
    <MyProfileScreen
      user={user}
      onOpenSettings={() => router.push("/settings")}
      onOpenAsk={() => router.push("/ask")}
      onOpenPost={openPost}
    />
  );
}
