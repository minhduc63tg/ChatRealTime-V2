import React, { useMemo } from "react";
import { useAppTheme } from "../../theme";
import {
  Image,
  Linking,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Text } from "../common/Text";
import { Icon } from "../common/Icon";
import { useVideoPlayer, VideoView } from "expo-video";
import type { Message } from "../../types";
import { formatTime } from "../../utils";
import { Alert } from "../../lib/alert";

interface MessageBubbleProps {
  message: Message;
  currentUserId: number;
  onLongPress?: (message: Message) => void;
  onOpenPost?: (postId: string) => void;
  translatedText?: string;
  isGroup?: boolean;
  showSeen?: boolean;
}

const STICKER_ICON_GLYPHS: Record<string, string> = {
  "icon:smile": "🙂", "icon:smile-plus": "😄", "icon:heart": "❤️",
  "icon:sparkles": "✨", "icon:flame": "🔥", "icon:party": "🎉",
  "icon:rocket": "🚀", "icon:star": "⭐", "icon:like": "👍",
  "icon:thanks": "🤝", "icon:strong": "💪", "icon:zap": "⚡",
  "icon:badge-check": "✅", "icon:question": "❓", "icon:sticker": "🎴",
  "icon:file": "📎",
};

/** Khung bong bóng tin nhắn. */
function BubbleFrame({ isMe, isSticker, children }: { isMe: boolean; isSticker: boolean; children: React.ReactNode }) {
  const { colors } = useAppTheme();
  if (isSticker) return <View className="px-1 py-1">{children}</View>;
  const shape = { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9 };
  if (isMe) {
    return (
      <LinearGradient
        colors={[colors.accentFrom, colors.accentTo]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ ...shape, borderBottomRightRadius: 6 }}
      >
        {children}
      </LinearGradient>
    );
  }
  return (
    <View className="bg-surface-secondary" style={{ ...shape, borderBottomLeftRadius: 6 }}>
      {children}
    </View>
  );
}

function stickerGlyph(token: string): string {
  const raw = String(token || "").trim();
  if (raw.startsWith("emoji:")) return raw.slice(6) || "🙂";
  if (STICKER_ICON_GLYPHS[raw]) return STICKER_ICON_GLYPHS[raw];
  return raw || "🙂";
}

export function MessageBubble({
  message,
  currentUserId,
  onLongPress,
  onOpenPost,
  translatedText,
  isGroup,
  showSeen,
}: MessageBubbleProps) {
  const { colors } = useAppTheme();
  const { width: screenWidth } = useWindowDimensions();
  const isSystem = message.type === "system" || Number(message.senderId) === 0;
  const isMe = message.senderId === currentUserId;
  const imageWidth = Math.min(250, Math.max(180, screenWidth * 0.62));

  const isVideo = message.type === "video" && Boolean(message.mediaUrl);
  const player = useVideoPlayer((isVideo && message.mediaUrl) ? message.mediaUrl : (null as any), (playerInstance) => {
    playerInstance.loop = false;
  });

  const sharedPostMeta = useMemo(() => {
    if (message.type !== "share_post") return null;
    const meta = message.meta || {};
    const postId = String(meta.postId || "").trim();
    if (!postId) return null;
    return {
      postId,
      postAuthor: String(meta.postAuthor || "").trim(),
      postContent: String(meta.postContent || "").trim(),
      postMediaUrl: String(meta.postMediaUrl || "").trim(),
      // Backend (G0) không gửi nội dung bài bạn bè/riêng tư vào chat.
      restricted: Boolean(meta.restricted),
    };
  }, [message.meta, message.type]);

  if (isSystem) {
    return (
      <View className="px-4 py-2 items-center">
        <Text className="text-[11px] text-muted-foreground text-center">
          {message.content}
        </Text>
      </View>
    );
  }

  const isSticker = message.type === "sticker" && !message.isRecalled;
  const stickerValue = isSticker
    ? stickerGlyph(String((message.meta as any)?.sticker || message.content || ""))
    : "";
  const seenReaders = (message.readBy || []).filter(
    (r) => Number(r.userId) !== Number(currentUserId),
  );
  const textValue = message.isRecalled
    ? "Tin nhắn đã được thu hồi"
    : message.content;
  const imageRatio = useMemo(() => {
    if (message.type !== "image") return 1;
    const width = Number((message.meta as any)?.width || 0);
    const height = Number((message.meta as any)?.height || 0);
    if (width > 0 && height > 0) {
      return Math.min(1.6, Math.max(0.75, width / height));
    }
    return 1;
  }, [message.meta, message.type]);
  const hidePlaceholderText =
    !message.isRecalled &&
    ((message.type === "image" &&
      Boolean(String(message.mediaUrl || "").trim()) &&
      textValue.trim() === "[Anh]") ||
      (message.type === "file" &&
        Boolean(String(message.mediaUrl || "").trim()) &&
        textValue.trim().startsWith("[Tep]")));

  const handleOpenFile = async () => {
    const fileUrl = String(message.mediaUrl || "").trim();
    if (!fileUrl) return;
    const canOpen = await Linking.canOpenURL(fileUrl);
    if (!canOpen) {
      Alert.alert("Không mở được tệp", "Đường dẫn tệp không hợp lệ.");
      return;
    }
    await Linking.openURL(fileUrl);
  };

  return (
    <View
      className="flex-row px-4 py-1"
      style={{ justifyContent: isMe ? "flex-end" : "flex-start" }}
    >
      <TouchableOpacity
        activeOpacity={0.85}
        onLongPress={() => onLongPress?.(message)}
        delayLongPress={280}
        style={{ maxWidth: "76%", minWidth: 72 }}
      >
        <BubbleFrame isMe={isMe} isSticker={isSticker}>
          {message.replyTo && (
            <View
              style={{
                borderLeftWidth: 2,
                borderLeftColor: isMe ? "rgba(255,255,255,0.5)" : colors.primary,
                paddingLeft: 6,
                marginBottom: 6,
                opacity: 0.85,
              }}
            >
              <Text
                style={{ fontSize: 11, fontWeight: "600", color: isMe ? "rgba(255,255,255,0.9)" : colors.primary }}
                numberOfLines={1}
              >
                {message.replyTo.senderName}
              </Text>
              <Text
                style={{ fontSize: 11, color: isMe ? "rgba(255,255,255,0.75)" : colors.mutedForeground }}
                numberOfLines={1}
              >
                {message.replyTo.type === "image" ? "🖼 Ảnh"
                  : message.replyTo.type === "video" ? "📹 Video"
                  : message.replyTo.type === "file" ? "📎 Tệp"
                  : String(message.replyTo.content || "")}
              </Text>
            </View>
          )}

          {!isMe && isGroup && (
            <Text className="text-primary text-xs font-semibold mb-0.5">
              {message.senderName}
            </Text>
          )}

          {isSticker ? (
            <Text style={{ fontSize: 56, lineHeight: 64 }}>{stickerValue}</Text>
          ) : null}

          {message.type === "image" && message.mediaUrl ? (
            <Image
              source={{ uri: message.mediaUrl }}
              className="rounded-xl mb-2"
              style={{
                width: imageWidth,
                aspectRatio: imageRatio,
                maxHeight: 300,
                minHeight: 120,
              }}
              resizeMode="contain"
            />
          ) : null}

          {message.type === "video" && message.mediaUrl ? (
            <VideoView
              player={player}
              allowsFullscreen
              allowsPictureInPicture
              style={{
                width: imageWidth,
                height: 180,
                borderRadius: 12,
                marginBottom: 8,
              }}
            />
          ) : null}

          {message.type === "file" && message.mediaUrl ? (
            <TouchableOpacity
              className={`rounded-xl border px-3 py-2 mb-2 ${
                isMe ? "border-white/30 bg-white/10" : "border-border bg-surface-secondary"
              }`}
              onPress={() => {
                void handleOpenFile();
              }}
              activeOpacity={0.8}
            >
              <Text
                className={`text-xs font-semibold ${
                  isMe ? "text-white" : "text-foreground"
                }`}
                numberOfLines={1}
              >
                {message.fileName || "Tệp đính kèm"}
              </Text>
              <Text className={`text-[10px] mt-1 ${isMe ? "text-white/75" : "text-muted-foreground"}`}>
                Chạm để mở tệp
              </Text>
            </TouchableOpacity>
          ) : null}

          {sharedPostMeta ? (
            <TouchableOpacity
              className={`rounded-xl border px-3 py-2 mb-2 ${
                isMe ? "border-white/30 bg-white/10" : "border-border bg-surface-secondary"
              }`}
              onPress={() => onOpenPost?.(sharedPostMeta.postId)}
              activeOpacity={0.8}
            >
              <Text
                className={`text-xs font-semibold mb-1 ${
                  isMe ? "text-white" : "text-foreground"
                }`}
              >
                Bài viết đã chia sẻ
              </Text>
              {sharedPostMeta.postAuthor ? (
                <Text
                  className={`text-[11px] mb-1 ${isMe ? "text-white/90" : "text-muted-foreground"}`}
                >
                  Tác giả: {sharedPostMeta.postAuthor}
                </Text>
              ) : null}
              {sharedPostMeta.postContent || sharedPostMeta.restricted ? (
                <Text
                  className={`text-xs ${isMe ? "text-white/90" : "text-foreground"}`}
                  numberOfLines={3}
                >
                  {sharedPostMeta.restricted ? "🔒 Bài viết giới hạn người xem" : sharedPostMeta.postContent}
                </Text>
              ) : null}
              <Text className={`text-[10px] mt-1 ${isMe ? "text-white/75" : "text-primary"}`}>
                Nhấn để mở bài viết
              </Text>
            </TouchableOpacity>
          ) : null}

          {!isSticker && !!textValue && !hidePlaceholderText ? (
            <Text
              className={`text-sm ${
                message.isRecalled
                  ? isMe
                    ? "text-white/80 italic"
                    : "text-muted-foreground italic"
                  : isMe
                    ? "text-white"
                    : "text-foreground"
              }`}
              style={{ flexShrink: 1, lineHeight: 21, fontSize: 15 }}
            >
              {textValue}
            </Text>
          ) : null}

          {translatedText ? (
            <View style={{ marginTop: 4, borderTopWidth: 1, borderTopColor: isMe ? "rgba(255,255,255,0.2)" : colors.border, paddingTop: 4 }}>
              <View className="flex-row items-start">
                <Icon name="globe" size={12} color={isMe ? "rgba(255,255,255,0.8)" : colors.mutedForeground} style={{ marginRight: 4, marginTop: 2 }} />
                <Text style={{ flex: 1, fontSize: 12, color: isMe ? "rgba(255,255,255,0.85)" : colors.mutedForeground, fontStyle: "italic" }}>
                  {translatedText}
                </Text>
              </View>
            </View>
          ) : null}

          <View className="flex-row items-center self-end mt-1">
            {message.isPinned ? (
              <Icon name="pin" active size={10} color={isMe && !isSticker ? "rgba(255,255,255,0.75)" : colors.mutedForeground} style={{ marginRight: 3 }} />
            ) : null}
            <Text className={`text-[10px] ${isMe && !isSticker ? "text-white/75" : "text-muted-foreground"}`}>
              {formatTime(message.createdAt)}
            </Text>
          </View>
        </BubbleFrame>

        {isMe && showSeen && seenReaders.length > 0 ? (
          <Text className="text-[10px] text-muted-foreground self-end mt-0.5 mr-1">
            {isGroup ? `Đã xem (${seenReaders.length})` : "Đã xem"}
          </Text>
        ) : null}

        {/* Reactions */}
        {message.reactions && message.reactions.length > 0 && (
          <View className={`flex-row absolute -bottom-3 ${isMe ? "right-2" : "left-2"}`}>
            {message.reactions.map((reaction, index) => {
              let emoji = "👍";
              if (reaction.type === "love") emoji = "❤️";
              else if (reaction.type === "smile") emoji = "😆";
              else if (reaction.type === "wow") emoji = "😮";
              else if (reaction.type === "sad") emoji = "😢";
              else if (reaction.type === "angry") emoji = "😡";

              return (
                <View 
                  key={`${reaction.type}-${index}`}
                  className="bg-surface-elevated border border-border rounded-full px-1.5 py-0.5 flex-row items-center ml-1"
                >
                  <Text style={{ fontSize: 10 }}>{emoji}</Text>
                  {reaction.count > 1 && (
                    <Text className="text-[10px] text-muted-foreground font-semibold ml-1">
                      {reaction.count}
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}
