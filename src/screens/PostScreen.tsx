import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Text } from "../components/common/Text";
import { PostCard } from "../components/feed/PostCard";
import { PostCommentsScreen } from "../components/feed/PostCommentsScreen";
import { usePostActions } from "../components/feed/usePostActions";
import { api } from "../lib/api";
import { useAppTheme } from "../theme";
import type { AuthUser, FeedPost } from "../types";
import { Alert } from "../lib/alert";

interface PostScreenProps {
  user: AuthUser;
  postId: string;
  onBack: () => void;
  onHashtagPress?: (tag: string) => void;
}

/** Một bài viết đầy đủ (thẻ như ở Bảng tin) kèm bình luận. */
export function PostScreen({ user, postId, onBack, onHashtagPress }: PostScreenProps) {
  const { colors } = useAppTheme();
  // Dạng danh sách để dùng chung phần xử lý với Bảng tin.
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [error, setError] = useState("");
  const post = posts.find((item) => item.id === postId);

  const loadPost = useCallback(async () => {
    try {
      const res = await api.getPost(postId);
      setPosts([res.post]);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không tải được bài viết");
    }
  }, [postId]);

  useEffect(() => {
    void loadPost();
  }, [loadPost]);

  const actions = usePostActions({
    user,
    setPosts,
    reload: loadPost,
    onDeleted: onBack,
    // Bài mới không hiện ở màn này nên cần báo đã chia sẻ.
    onShared: () => Alert.alert("Đã chia sẻ", "Bài viết đã lên trang cá nhân của bạn."),
  });

  return (
    <>
      <PostCommentsScreen
        postId={postId}
        currentUserId={user.id}
        onBack={onBack}
        onCommentAdded={() => void loadPost()}
        renderHeader={(focusInput) =>
          post ? (
            <PostCard
              post={post}
              currentUserId={user.id}
              {...actions.cardProps(post)}
              onComment={focusInput}
              onHashtagPress={onHashtagPress}
            />
          ) : (
            <View className="py-6 items-center">
              {error ? (
                <Text className="text-sm text-muted-foreground">{error}</Text>
              ) : (
                <ActivityIndicator color={colors.primary} />
              )}
            </View>
          )
        }
      />
      {actions.modals}
    </>
  );
}
