import React, { useCallback, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { api } from "../../lib";
import { useAppTheme } from "../../theme";
import type { AuthUser, FeedPost } from "../../types";
import { Avatar } from "../common/Avatar";
import { BottomSheet } from "../common/BottomSheet";
import { Button } from "../common/Button";
import { EmptyState } from "../common/EmptyState";
import { Text, TextInput } from "../common/Text";
import { PostComposer } from "./PostComposer";
import { Alert } from "../../lib/alert";

type ShareFriend = {
  id: number;
  name: string;
};

type PostActionsOptions = {
  user: AuthUser;
  /** Danh sách bài của màn đang dùng; thích, sửa, xóa cập nhật thẳng vào đây. */
  setPosts: React.Dispatch<React.SetStateAction<FeedPost[]>>;
  /** Tải lại sau khi đăng, sửa hoặc chia sẻ. */
  reload: () => void | Promise<void>;
  /** Có thì menu của bài người khác mới có "Ẩn bài viết". */
  onHide?: (post: FeedPost) => void;
  onDeleted?: () => void;
  /** Gọi sau khi chia sẻ lên trang cá nhân thành công. */
  onShared?: () => void;
};

/** Thao tác trên thẻ bài viết (thích, lưu, chia sẻ, sửa, xóa, báo cáo), dùng cho Bảng tin và màn bài viết. */
export function usePostActions({ user, setPosts, reload, onHide, onDeleted, onShared }: PostActionsOptions) {
  const { colors } = useAppTheme();
  const [showComposer, setShowComposer] = useState(false);
  const [composerMode, setComposerMode] = useState<"create" | "edit">("create");
  const [editingPost, setEditingPost] = useState<FeedPost | null>(null);
  const [savedPostIds, setSavedPostIds] = useState<Set<string>>(new Set());
  const [sharePost, setSharePost] = useState<FeedPost | null>(null);
  const [shareNote, setShareNote] = useState("");
  const [shareFriends, setShareFriends] = useState<ShareFriend[]>([]);
  const [isLoadingShareFriends, setIsLoadingShareFriends] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      api
        .listSavedPosts()
        .then((res) => setSavedPostIds(new Set((res.posts || []).map((p) => String(p.id)))))
        .catch(() => undefined);
    }, []),
  );

  const handleSave = async (post: FeedPost) => {
    const isSaved = savedPostIds.has(String(post.id));
    try {
      if (isSaved) {
        await api.unsavePost(post.id);
        setSavedPostIds((prev) => { const next = new Set(prev); next.delete(String(post.id)); return next; });
      } else {
        await api.savePost(post.id);
        setSavedPostIds((prev) => new Set([...prev, String(post.id)]));
      }
    } catch {
      /* silent */
    }
  };

  const handleLike = async (post: FeedPost) => {
    try {
      if (post.viewerReaction) {
        const res = await api.unreactPost(post.id);
        setPosts((prev) => prev.map((p) => (p.id === post.id ? res.post : p)));
      } else {
        const res = await api.reactPost(post.id, "like");
        setPosts((prev) => prev.map((p) => (p.id === post.id ? res.post : p)));
      }
    } catch {
      /* silent */
    }
  };

  const handleReact = async (post: FeedPost, type: string) => {
    try {
      const res = post.viewerReaction === type
        ? await api.unreactPost(post.id)
        : await api.reactPost(post.id, type);
      setPosts((prev) => prev.map((p) => (p.id === post.id ? res.post : p)));
    } catch {
      /* silent */
    }
  };

  const openShareModal = async (post: FeedPost) => {
    setSharePost(post);
    setShareNote("");
    setIsLoadingShareFriends(true);
    try {
      const res = await api.listFriends();
      setShareFriends((res.friends || []).map((friend) => ({
        id: Number(friend.id),
        name: String(friend.name || "Bạn bè"),
      })));
    } catch {
      setShareFriends([]);
    } finally {
      setIsLoadingShareFriends(false);
    }
  };

  const closeShareModal = () => {
    setSharePost(null);
    setShareNote("");
    setShareFriends([]);
    setIsSharing(false);
  };

  const shareToProfile = async () => {
    if (!sharePost) return;
    setIsSharing(true);
    try {
      const note = shareNote.trim();
      const sourceContent = sharePost.content || "";
      const composed = `Chia sẻ bài viết của ${sharePost.authorName}\n${note ? `${note}\n` : ""}${sourceContent}`.trim();
      const res = await api.createPost({
        content: composed || undefined,
        mediaUrl: sharePost.mediaUrl || undefined,
        visibility: "public",
      });
      setPosts((prev) => [res.post, ...prev]);
      closeShareModal();
      void reload();
      onShared?.();
    } catch (err) {
      Alert.alert(
        "Chia sẻ thất bại",
        err instanceof Error ? err.message : "Không thể chia sẻ bài viết",
      );
      setIsSharing(false);
    }
  };

  const shareToFriend = async (friendId: number) => {
    if (!sharePost) return;
    setIsSharing(true);
    try {
      const direct = await api.createDirectConversation(friendId);
      await api.sendSharedPostMessage(direct.conversation.id, {
        text: shareNote.trim(),
        postId: sharePost.id,
        postAuthor: sharePost.authorName,
        postContent: sharePost.content,
        postMediaUrl: sharePost.mediaUrl || "",
      });
      closeShareModal();
      Alert.alert("Đã chia sẻ", "Đã gửi bài viết cho bạn bè.");
    } catch (err) {
      Alert.alert(
        "Chia sẻ thất bại",
        err instanceof Error ? err.message : "Không thể gửi bài viết",
      );
      setIsSharing(false);
    }
  };

  const handleHidePost = (post: FeedPost) => {
    onHide?.(post);
    Alert.alert("Đã ẩn", "Bài viết đã được ẩn khỏi bảng tin của bạn.");
  };

  const handleReportPost = async (post: FeedPost) => {
    try {
      await api.submitReport({
        targetType: "post",
        targetId: post.id,
        reason: "Nội dung không phù hợp trên bảng tin",
        details: `Bài viết từ ${post.authorName}`,
      });
      Alert.alert("Đã báo cáo", "Cảm ơn bạn đã gửi phản hồi.");
    } catch (err) {
      Alert.alert(
        "Báo cáo thất bại",
        err instanceof Error ? err.message : "Không thể gửi báo cáo",
      );
    }
  };

  const handleDelete = async (post: FeedPost) => {
    Alert.alert("Xóa bài viết", "Bạn có chắc muốn xóa?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          try {
            await api.deletePost(post.id);
            setPosts((prev) => prev.filter((p) => p.id !== post.id));
            onDeleted?.();
          } catch (err) {
            Alert.alert(
              "Xóa thất bại",
              err instanceof Error ? err.message : "Không thể xóa bài viết",
            );
          }
        },
      },
    ]);
  };

  const handleOpenPostMenu = (post: FeedPost) => {
    const isOwner = post.authorId === user.id;
    if (isOwner) {
      Alert.alert("Tùy chọn bài viết", "Chọn thao tác", [
        {
          text: "Chỉnh sửa",
          onPress: () => {
            setEditingPost(post);
            setComposerMode("edit");
            setShowComposer(true);
          },
        },
        {
          text: "Xóa",
          style: "destructive",
          onPress: () => handleDelete(post),
        },
        { text: "Hủy", style: "cancel" },
      ]);
      return;
    }

    Alert.alert("Tùy chọn bài viết", "Chọn thao tác", [
      ...(onHide ? [{ text: "Ẩn bài viết", onPress: () => handleHidePost(post) }] : []),
      {
        text: "Báo cáo bài viết",
        style: "destructive",
        onPress: () => {
          void handleReportPost(post);
        },
      },
      { text: "Hủy", style: "cancel" },
    ]);
  };

  const handlePost = async (payload: {
    content?: string;
    mediaUrl?: string;
    visibility: "public" | "friends" | "private";
  }) => {
    try {
      if (composerMode === "edit" && editingPost) {
        const res = await api.updatePost(editingPost.id, payload);
        setPosts((prev) =>
          prev.map((item) => (item.id === editingPost.id ? res.post : item)),
        );
      } else {
        const res = await api.createPost(payload);
        setPosts((prev) => [res.post, ...prev]);
      }
      void reload();
      setEditingPost(null);
      setComposerMode("create");
    } catch (err) {
      Alert.alert(
        composerMode === "edit" ? "Lưu thất bại" : "Đăng thất bại",
        err instanceof Error ? err.message : "Không thể lưu bài viết",
      );
      throw err;
    }
  };

  const openComposer = () => {
    setComposerMode("create");
    setEditingPost(null);
    setShowComposer(true);
  };

  const cardProps = (post: FeedPost) => ({
    isSaved: savedPostIds.has(String(post.id)),
    onLike: () => void handleLike(post),
    onReact: (type: string) => void handleReact(post, type),
    onShare: () => void openShareModal(post),
    onSave: () => void handleSave(post),
    onMenu: () => handleOpenPostMenu(post),
  });

  const modals = (
    <>
      <PostComposer
        visible={showComposer}
        userName={user.fullName}
        mode={composerMode}
        initialValue={
          editingPost
            ? {
                content: editingPost.content,
                mediaUrl: editingPost.mediaUrl,
                visibility: editingPost.visibility,
              }
            : undefined
        }
        onClose={() => {
          setShowComposer(false);
          setEditingPost(null);
          setComposerMode("create");
        }}
        onPost={handlePost}
      />

      {/* Chia sẻ bài viết */}
      <BottomSheet visible={Boolean(sharePost)} onClose={closeShareModal} title="Chia sẻ bài viết">
        <View className="px-5 pb-2">
          <View className="bg-surface-secondary rounded-2xl px-4 justify-center mb-3" style={{ height: 48 }}>
            <TextInput
              className="text-[15px] text-foreground"
              value={shareNote}
              onChangeText={setShareNote}
              placeholder="Thêm lời nhắn (tùy chọn)"
              placeholderTextColor={colors.mutedForeground}
              selectionColor={colors.primary}
            />
          </View>
          <Button title="Chia sẻ lên trang cá nhân" leftIcon="share" onPress={() => void shareToProfile()} loading={isSharing} />

          <Text className="text-sm text-foreground font-bold mt-5 mb-2">Gửi cho bạn bè</Text>
          {isLoadingShareFriends ? (
            <View className="py-6 items-center">
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : shareFriends.length === 0 ? (
            <EmptyState icon="friends" title="Chưa có bạn bè để chia sẻ" subtitle="Kết bạn trước khi gửi bài viết qua tin nhắn." />
          ) : (
            shareFriends.map((item) => (
              <View key={String(item.id)} className="flex-row items-center py-2">
                <Avatar name={item.name} size="sm" />
                <Text className="flex-1 ml-3 text-[15px] text-foreground font-medium" numberOfLines={1}>
                  {item.name}
                </Text>
                <Button
                  title="Gửi"
                  size="sm"
                  variant="soft"
                  fullWidth={false}
                  disabled={isSharing}
                  onPress={() => void shareToFriend(item.id)}
                />
              </View>
            ))
          )}
        </View>
      </BottomSheet>
    </>
  );

  return { cardProps, openComposer, modals };
}
