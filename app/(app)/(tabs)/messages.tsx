import React from "react";
import { openConversation } from "../../../src/navigation/routes";
import { useCurrentUser } from "../../../src/providers/SessionProvider";
import { ConversationListScreen } from "../../../src/screens/ConversationListScreen";

export default function MessagesRoute() {
  const user = useCurrentUser();
  return <ConversationListScreen user={user} onOpenConversation={openConversation} />;
}
