import React from "react";
import { goBack, openPushTarget } from "../../src/navigation/routes";
import { NotificationsScreen } from "../../src/screens/NotificationsScreen";

export default function NotificationsRoute() {
  return <NotificationsScreen onBack={goBack} onOpenTarget={openPushTarget} />;
}
