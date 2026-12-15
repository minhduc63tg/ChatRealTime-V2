import React, { useState } from "react";
import { Image, Pressable, View } from "react-native";
import { useVideoPlayer, VideoView } from "expo-video";
import { useAppTheme, lightColors } from "../../theme";
import { Text } from "../common/Text";
import { Icon, type IconName } from "../common/Icon";
import { IconButton } from "../common/IconButton";
import { Avatar } from "../common/Avatar";
import type { FeedPost } from "../../types";
import { formatTime } from "../../utils";

const isVideoUrl = (url: string | null | undefined) => {
  if (!url) return false;
  return /\.(mp4|mkv|webm|avi|mov|3gp|m4v)(\?.*)?$/i.test(url);
};

const REACTIONS = [
  { type: "like", emoji: "👍", label: "Thích" },
  { type: "love", emoji: "❤️", label: "Yêu thích" },
  { type: "haha", emoji: "😆", label: "Haha" },
  { type: "wow", emoji: "😮", label: "Wow" },
  { type: "sad", emoji: "😢", label: "Buồn" },
  { type: "angry", emoji: "😡", label: "Phẫn nộ" },
];

/** Màu chữ của nút khi đã thả cảm xúc (màu cảm xúc, giống nhau ở cả 2 chế độ). */
const REACTION_COLORS: Record<string, string> = {
  like: lightColors.primary,
  love: "#e0245e",
  haha: "#f59e0b",
  wow: "#f59e0b",
  sad: "#f59e0b",
  angry: "#f4540c",
};

interface PostCardProps {
  post: FeedPost;
  currentUserId: number;
  isSaved?: boolean;
  onLike: () => void;
  onReact?: (type: string) => void;
  onComment: () => void;
  onShare: () => void;
  onSave?: () => void;
  onMenu: () => void;
  onHashtagPress?: (tag: string) => void;
}

/** Nút hành động dạng viên thuốc ở chân bài viết. */
function ActionPill({
  icon,
  label,
  color,
  onPress,
  onLongPress,
  leading,
}: {
  icon?: IconName;
  label: string;
  color: string;
  onPress?: () => void;
  onLongPress?: () => void;
  leading?: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={300}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.6 : 1 })}
    >
      <View className="flex-row items-center justify-center rounded-full py-2.5">
        {leading ?? (icon ? <Icon name={icon} size={19} color={color} /> : null)}
        <Text className="text-[13px] font-semibold ml-1.5" style={{ color }} numberOfLines={1}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

export function PostCard({
  post,
  currentUserId,
  isSaved = false,
  onLike,
  onReact,
  onComment,
  onShare,
  onSave,
  onMenu,
  onHashtagPress,
}: PostCardProps) {
  const { colors, isDark } = useAppTheme();
  void currentUserId;
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const isVideo = isVideoUrl(post.mediaUrl);
  const player = useVideoPlayer(isVideo && post.mediaUrl ? post.mediaUrl : (null as any), (playerInstance) => {
    playerInstance.loop = false;
  });

  const handleHeartTap = () => {
    if (showEmojiPicker) {
      setShowEmojiPicker(false);
      return;
    }
    onLike();
  };

  const handlePickEmoji = (type: string) => {
    setShowEmojiPicker(false);
    onReact?.(type);
  };

  const activeReaction = post.viewerReaction ? REACTIONS.find((r) => r.type === post.viewerReaction) : null;
  const activeColor = activeReaction ? REACTION_COLORS[activeReaction.type] || colors.primary : colors.mutedForeground;
  const parts = String(post.content || "").split(/(#\w+)/g);

  return (
    <View
      className={`bg-surface rounded-3xl mb-3 ${isDark ? "border border-border" : ""}`}
      style={!isDark ? { shadowColor: colors.foreground, shadowOpacity: 0.05, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 2 } : undefined}
    >
      {/* Header */}
      <View className="flex-row items-center px-4 pt-4 pb-3">
        <Avatar name={post.authorName} avatarUrl={post.authorAvatar} size="md" />
        <View className="flex-1 ml-3">
          <Text className="text-foreground font-bold text-[15px]" numberOfLines={1}>
            {post.authorName}
          </Text>
          <View className="flex-row items-center mt-0.5">
            <Text className="text-muted-foreground text-xs">{formatTime(post.createdAt)}</Text>
            <Text className="text-muted-foreground text-xs mx-1">·</Text>
            <Icon name={post.visibility === "public" ? "globe" : post.visibility === "friends" ? "friends" : "lock"} size={12} color={colors.mutedForeground} />
          </View>
        </View>
        <IconButton icon="more" onPress={onMenu} accessibilityLabel="Tùy chọn bài viết" iconSize={20} color={colors.mutedForeground} size={36} />
      </View>

      {/* Nội dung (hashtag bấm được) */}
      {post.content ? (
        <Text className="text-foreground text-[15px] leading-6 px-4 mb-3">
          {parts.map((part, i) =>
            /^#\w+$/.test(part) ? (
              <Text key={i} className="text-primary font-semibold" onPress={() => onHashtagPress?.(part.slice(1))}>
                {part}
              </Text>
            ) : (
              part
            ),
          )}
        </Text>
      ) : null}

      {/* Media */}
      {post.mediaUrl ? (
        <View className="px-3 mb-3">
          {isVideo ? (
            <VideoView style={{ width: "100%", height: 260, borderRadius: 20 }} player={player} allowsFullscreen allowsPictureInPicture />
          ) : (
            <Image
              source={{ uri: post.mediaUrl }}
              className="w-full bg-surface-secondary"
              style={{ height: 260, borderRadius: 20 }}
              resizeMode="cover"
              accessibilityLabel={`Ảnh trong bài viết của ${post.authorName}`}
            />
          )}
        </View>
      ) : null}

      {/* Thống kê */}
      {post.reactionCount > 0 || post.commentCount > 0 ? (
        <View className="flex-row items-center px-4 pb-2">
          {post.reactionCount > 0 ? (
            <View className="flex-row items-center flex-1">
              <View className="w-5 h-5 rounded-full bg-primary-soft items-center justify-center">
                <Text style={{ fontSize: 11 }}>{activeReaction?.emoji ?? "👍"}</Text>
              </View>
              <Text className="text-muted-foreground text-xs ml-1.5">{post.reactionCount}</Text>
            </View>
          ) : (
            <View className="flex-1" />
          )}
          {post.commentCount > 0 ? (
            <Pressable onPress={onComment} hitSlop={6}>
              <Text className="text-muted-foreground text-xs">{post.commentCount} bình luận</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {/* Bảng chọn cảm xúc (nhấn giữ nút Thích) */}
      {showEmojiPicker ? (
        <>
          <Pressable
            onPress={() => setShowEmojiPicker(false)}
            style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 10 }}
            accessibilityLabel="Đóng bảng cảm xúc"
          />
          <View
            className="absolute left-3 right-3 flex-row justify-around bg-surface-elevated rounded-full border border-border px-2 py-1.5"
            style={{ bottom: 56, zIndex: 20, elevation: 6, shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } }}
          >
            {REACTIONS.map(({ type, emoji, label }) => {
              const isActive = post.viewerReaction === type;
              return (
                <Pressable key={type} onPress={() => handlePickEmoji(type)} accessibilityLabel={label} hitSlop={4}>
                  <View className={`w-11 h-11 items-center justify-center rounded-full ${isActive ? "bg-primary-soft" : ""}`}>
                    <Text style={{ fontSize: 24 }}>{emoji}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </>
      ) : null}

      {/* Hành động */}
      <View className="flex-row items-center border-t border-border mx-3 py-1">
        <ActionPill
          label={activeReaction ? activeReaction.label : "Thích"}
          color={activeColor}
          onPress={handleHeartTap}
          onLongPress={() => setShowEmojiPicker((v) => !v)}
          leading={activeReaction ? <Text style={{ fontSize: 17 }}>{activeReaction.emoji}</Text> : <Icon name="like" size={19} color={colors.mutedForeground} />}
        />
        <ActionPill icon="comment" label="Bình luận" color={colors.mutedForeground} onPress={onComment} />
        <ActionPill icon="share" label="Chia sẻ" color={colors.mutedForeground} onPress={onShare} />
        <IconButton
          icon="bookmark"
          active={isSaved}
          onPress={onSave}
          accessibilityLabel={isSaved ? "Bỏ lưu bài viết" : "Lưu bài viết"}
          color={isSaved ? colors.primary : colors.mutedForeground}
          size={38}
          iconSize={20}
        />
      </View>
    </View>
  );
}
