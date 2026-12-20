import React from "react";
import { router } from "expo-router";
import { openPost } from "../../src/navigation/routes";
import { NotificationsScreen } from "../../src/screens/NotificationsScreen";

export default function NotificationsRoute() {
  return <NotificationsScreen onOpenPost={openPost} onOpenAsk={() => router.push("/ask")} />;
}
