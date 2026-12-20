import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FlatList, RefreshControl, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { ConversationItem } from "../components/chat/ConversationItem";
import { EmptyState } from "../components/common/EmptyState";
import { IconButton } from "../components/common/IconButton";
import { TopBar } from "../components/common/TopBar";
import { SearchBar } from "../components/search/SearchBar";
import { api, authStore, getSocket } from "../lib";
import { useAppTheme } from "../theme";
import type { AuthUser, Conversation } from "../types";
import { ComposeConversationModal } from "./messages/components";
import { resolveConvDisplayName } from "./messages/helpers";
import { useConversationCompose } from "./messages/hooks";

const REFRESH_EVENTS = [
  "message:new",
  "message:updated",
  "message:deleted",
  "conversation:updated",
  "conversation:members",
];

interface ConversationListScreenProps {
  user: AuthUser;
  onOpenConversation: (conversationId: string) => void;
}

/** Danh sách hội thoại; chạm một dòng để mở màn hội thoại. */
export function ConversationListScreen({ user, onOpenConversation }: ConversationListScreenProps) {
  const { colors } = useAppTheme();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [keyword, setKeyword] = useState("");
  // Hội thoại vừa mở hoặc vừa tạo vẫn hiện dù chưa có tin nhắn.
  const createdIdsRef = useRef<Set<string>>(new Set());

  const loadConversations = useCallback(async () => {
    try {
      const res = await api.listConversations();
      setConversations(
        (res.conversations || []).filter(
          (item) =>
            Boolean(String(item.lastMessage || "").trim()) ||
            Number(item.unreadCount || 0) > 0 ||
            Boolean(item.isGroup && String(item.name || "").trim()) ||
            createdIdsRef.current.has(item.id),
        ),
      );
    } catch {
      /* silent */
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Tải khi vào tab và mỗi lần quay về (số chưa đọc đổi sau khi xem hội thoại).
  useFocusEffect(
    useCallback(() => {
      void loadConversations();
    }, [loadConversations]),
  );

  useEffect(() => {
    const token = authStore.getTokens()?.accessToken;
    if (!token) return;
    const socket = getSocket(token);
    let timer: ReturnType<typeof setTimeout> | null = null;
    const scheduleLoad = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => void loadConversations(), 300);
    };
    REFRESH_EVENTS.forEach((event) => socket.on(event, scheduleLoad));
    return () => {
      REFRESH_EVENTS.forEach((event) => socket.off(event, scheduleLoad));
      if (timer) clearTimeout(timer);
    };
  }, [loadConversations]);

  const open = useCallback(
    async (conversation: Conversation) => {
      createdIdsRef.current.add(conversation.id);
      onOpenConversation(conversation.id);
    },
    [onOpenConversation],
  );

  const upsertConversation = useCallback((conversation: Conversation) => {
    createdIdsRef.current.add(conversation.id);
    setConversations((prev) =>
      prev.some((item) => item.id === conversation.id) ? prev : [conversation, ...prev],
    );
  }, []);

  const compose = useConversationCompose({ upsertConversation, openConversation: open });

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((item) => {
      const name = String(item.name || "").toLowerCase();
      const participants = (item.participants || [])
        .map((p) => String(p.name || "").toLowerCase())
        .join(" ");
      return name.includes(q) || participants.includes(q) || (item.isGroup && "nhom group".includes(q));
    });
  }, [conversations, keyword]);

  return (
    <View className="flex-1 bg-background">
      <TopBar
        variant="large"
        title="Tin nhắn"
        rightAction={
          <IconButton
            icon="friends"
            variant="soft"
            onPress={() => compose.openCompose("group")}
            accessibilityLabel="Tạo nhóm chat"
            iconSize={20}
          />
        }
      />
      <SearchBar value={keyword} onChangeText={setKeyword} placeholder="Tìm cuộc trò chuyện hoặc nhóm..." />
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item }) => (
          <ConversationItem
            conversation={item}
            displayName={resolveConvDisplayName(item, user.id)}
            onPress={() => void open(item)}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void loadConversations();
            }}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              icon="chat"
              title={keyword.trim() ? "Không tìm thấy cuộc trò chuyện phù hợp" : "Chưa có cuộc trò chuyện nào"}
              subtitle={keyword.trim() ? "Thử từ khóa khác để tìm nhóm hoặc bạn bè" : "Bắt đầu trò chuyện với bạn bè!"}
            />
          ) : null
        }
      />
      <ComposeConversationModal
        visible={compose.showComposeModal}
        composeMode={compose.composeMode}
        composeKeyword={compose.composeKeyword}
        searchUsers={compose.searchUsers}
        filteredFriends={compose.filteredFriends}
        groupName={compose.groupName}
        groupMemberIds={compose.groupMemberIds}
        isSearchingUsers={compose.isSearchingUsers}
        isSubmittingCompose={compose.isSubmittingCompose}
        onClose={compose.closeCompose}
        onChangeComposeMode={compose.setComposeMode}
        onChangeComposeKeyword={compose.setComposeKeyword}
        onChangeGroupName={compose.setGroupName}
        onToggleGroupMember={compose.toggleGroupMember}
        onCreateDirect={(targetUserId) => void compose.handleCreateDirect(targetUserId)}
        onCreateGroup={() => void compose.handleCreateGroup()}
      />
    </View>
  );
}
