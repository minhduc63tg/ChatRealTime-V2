import React from "react";
import { Redirect } from "expo-router";
import { useCurrentUser } from "../../../src/providers/SessionProvider";
import { ModeratorScreen } from "../../../src/screens/moderator/ModeratorScreen";

export default function ModeratorRoute() {
  const user = useCurrentUser();
  if (user.role !== "moderator") return <Redirect href="/" />;
  return <ModeratorScreen user={user} />;
}
