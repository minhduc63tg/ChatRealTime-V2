import React from "react";
import { router } from "expo-router";
import { goBack } from "../../src/navigation/routes";
import { useCurrentUser } from "../../src/providers/SessionProvider";
import { AskInboxScreen } from "../../src/screens/AskInboxScreen";

export default function AskRoute() {
  const user = useCurrentUser();
  return <AskInboxScreen user={user} onBack={goBack} onOpenSettings={() => router.push("/settings")} />;
}
