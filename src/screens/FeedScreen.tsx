import React, { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useAppTheme } from "../theme";
import {
  FlatList,
  Pressable,
  RefreshControl,
  View,
} from "react-native";
import { Text } from "../components/common/Text";
import { Icon } from "../components/common/Icon";
import { TopBar } from "../components/common/TopBar";
import { Card } from "../components/common/Card";
import { IconButton } from "../components/common/IconButton";
import { SkeletonPost } from "../components/common/Skeleton";
import { EmptyState } from "../components/common/EmptyState";
import { Avatar } from "../components/common/Avatar";
import { PostCard } from "../components/feed/PostCard";
import { usePostActions } from "../components/feed/usePostActions";
import { api, authStore, getSocket } from "../lib";
import type { AuthUser, FeedPost } from "../types";

interface FeedScreenProps {
  user: AuthUser;
  onLogout: () => void;
  onOpenAIChat?: () => void;
  onOpenNotifications?: () => void;
  /** Số thông báo chưa đọc (badge trên nút chuông). */
  notificationCount?: number;
  onOpenPost: (postId: string) => void;
  onHashtagPress?: (tag: string) => void;
}

export function FeedScreen({
  user,
  onLogout,
  onOpenAIChat,
  onOpenNotifications,
  notificationCount = 0,
  onOpenPost,
  onHashtagPress,
}: FeedScreenProps) {
  const { colors } = useAppTheme();
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [hiddenPostIds, setHiddenPostIds] = useState<Record<string, boolean>>(
    {},
  );
  const previousAvatarRef = useRef<string | null | undefined>(user.avatarUrl);
  const realtimeRefreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );


  const visiblePosts = posts.filter((item) => !hiddenPostIds[item.id]);

  const loadFeed = useCallback(async () => {
    try {
      setError("");
      const res = await api.listFeed();
      setPosts(res.posts || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Tải bảng tin thất bại");
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Tải khi vào màn và mỗi lần quay lại (bài có thể đã được thích, sửa, xóa ở màn khác).
  useFocusEffect(
    useCallback(() => {
      void loadFeed();
    }, [loadFeed]),
  );

  const hidePost = useCallback((post: FeedPost) => {
    setHiddenPostIds((prev) => ({ ...prev, [post.id]: true }));
  }, []);
  const actions = usePostActions({ user, setPosts, reload: loadFeed, onHide: hidePost });
  const { openComposer } = actions;

  useEffect(() => {
    if (previousAvatarRef.current === user.avatarUrl) return;
    previousAvatarRef.current = user.avatarUrl;
    void loadFeed();
  }, [user.avatarUrl, loadFeed]);

  useEffect(() => {
    const token = authStore.getTokens()?.accessToken;
    if (!token) return;

    const socket = getSocket(token);
    socket.emit("join-feed");

    const refreshFromRealtime = () => {
      if (realtimeRefreshTimerRef.current) return;
      realtimeRefreshTimerRef.current = setTimeout(() => {
        realtimeRefreshTimerRef.current = null;
        void loadFeed();
      }, 450);
    };

    // Backend phát các sự kiện này (emitSocialEvent broadcast toàn cục).
    socket.on("post:created", refreshFromRealtime);
    socket.on("post:updated", refreshFromRealtime);
    socket.on("post:deleted", refreshFromRealtime);
    socket.on("comment:created", refreshFromRealtime);

    return () => {
      socket.off("post:created", refreshFromRealtime);
      socket.off("post:updated", refreshFromRealtime);
      socket.off("post:deleted", refreshFromRealtime);
      socket.off("comment:created", refreshFromRealtime);
      socket.emit("leave-feed");
      if (realtimeRefreshTimerRef.current) {
        clearTimeout(realtimeRefreshTimerRef.current);
        realtimeRefreshTimerRef.current = null;
      }
    };
  }, [loadFeed]);

  const handleRefresh = () => {
    setRefreshing(true);
    void loadFeed();
  };

  return (
    <View className="flex-1 bg-background">
      <TopBar
        title="ZChat"
        variant="large"
        rightAction={
          <View className="flex-row items-center" style={{ gap: 6 }}>
            {onOpenAIChat ? (
              <IconButton icon="sparkles" variant="soft" onPress={onOpenAIChat} accessibilityLabel="Trợ lý AI" iconSize={20} />
            ) : null}
            {onOpenNotifications ? (
              <IconButton
                icon="bell"
                variant="surface"
                onPress={onOpenNotifications}
                accessibilityLabel={notificationCount ? `Thông báo, ${notificationCount} chưa đọc` : "Thông báo"}
                badge={notificationCount}
                iconSize={20}
              />
            ) : null}
          </View>
        }
      />

      <FlatList
        data={visiblePosts}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            currentUserId={user.id}
            {...actions.cardProps(item)}
            onComment={() => onOpenPost(item.id)}
            onHashtagPress={onHashtagPress}
          />
        )}
        contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 12, paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} colors={[colors.primary]} />}
        ListHeaderComponent={
          <>
            {/* Ô tạo bài viết */}
            <Card className="mb-3" size="none">
              <View className="flex-row items-center p-3">
                <Avatar name={user.fullName} avatarUrl={user.avatarUrl} size="md" />
                <Pressable onPress={openComposer} accessibilityRole="button" accessibilityLabel="Tạo bài viết" style={{ flex: 1 }}>
                  <View className="ml-3 bg-surface-secondary rounded-full px-4 justify-center" style={{ height: 44 }}>
                    <Text className="text-muted-foreground text-[15px]">Bạn đang nghĩ gì?</Text>
                  </View>
                </Pressable>
                <IconButton icon="images" variant="ghost" onPress={openComposer} accessibilityLabel="Đăng ảnh" color={colors.success} style={{ marginLeft: 4 }} />
              </View>
            </Card>

            {error ? (
              <View className="flex-row items-center bg-danger-soft rounded-2xl px-4 py-3 mb-3">
                <Icon name="alert" size={18} color={colors.danger} style={{ marginRight: 8 }} />
                <Text className="text-danger text-sm font-medium flex-1">{error}</Text>
              </View>
            ) : null}

            {isLoading && visiblePosts.length === 0 ? (
              <>
                <SkeletonPost />
                <SkeletonPost />
              </>
            ) : null}
          </>
        }
        ListFooterComponent={
          visiblePosts.length > 0 ? (
            <View className="items-center py-4">
              <Text className="text-xs text-muted-foreground">Bạn đã xem hết bài viết mới</Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              icon="document"
              title="Chưa có bài viết nào"
              subtitle="Hãy là người đầu tiên chia sẻ điều gì đó!"
              action={{ label: "Tạo bài viết", onPress: openComposer }}
            />
          ) : null
        }
      />

      {actions.modals}
    </View>
  );
}
