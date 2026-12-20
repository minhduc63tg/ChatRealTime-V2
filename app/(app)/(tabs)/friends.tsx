import React from "react";
import { openDirectMessage, openUserProfile } from "../../../src/navigation/routes";
import { useCurrentUser } from "../../../src/providers/SessionProvider";
import { FriendsScreen } from "../../../src/screens/FriendsScreen";

export default function FriendsRoute() {
  const user = useCurrentUser();
  return (
    <FriendsScreen
      user={user}
      onMessageFriend={(userId) => void openDirectMessage(userId)}
      onOpenUserProfile={(userId) => openUserProfile(userId, user.id)}
    />
  );
}
