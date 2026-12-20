import React from "react";
import { useLocalSearchParams } from "expo-router";
import { goBack, openDirectMessage, openPost } from "../../../src/navigation/routes";
import { useCurrentUser } from "../../../src/providers/SessionProvider";
import { UserProfileScreen } from "../../../src/screens/UserProfileScreen";

export default function UserRoute() {
  const user = useCurrentUser();
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <UserProfileScreen
      currentUser={user}
      userId={Number(id)}
      onBack={goBack}
      onMessageUser={(userId) => void openDirectMessage(userId)}
      onOpenPost={openPost}
    />
  );
}
