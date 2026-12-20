import type { AuthUser } from "../../types";

export type FriendCandidate = {
  id: number;
  name: string;
  avatarUrl?: string;
  status?: string;
  requestedByMe?: boolean;
};

export interface ConversationScreenProps {
  user: AuthUser;
  conversationId: string;
  onBack: () => void;
  onOpenUserProfile?: (userId: number) => void;
  onOpenPost?: (postId: string) => void;
}
