import React from "react";
import { goBack } from "../../src/navigation/routes";
import { AIChatScreen } from "../../src/screens/AIChatScreen";

export default function AIChatRoute() {
  return <AIChatScreen onExit={goBack} />;
}
