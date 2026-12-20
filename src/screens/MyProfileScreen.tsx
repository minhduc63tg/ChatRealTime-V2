import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useAppTheme } from "../theme";
import { ActivityIndicator, FlatList, TouchableOpacity, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { Text } from "../components/common/Text";
import { Icon, type IconName } from "../components/common/Icon";
import { Avatar } from "../components/common/Avatar";
import { Card } from "../components/common/Card";
import { EmptyState } from "../components/common/EmptyState";
import { TopBar } from "../components/common/TopBar";
import { SegmentedControl } from "../components/common/SegmentedControl";
import { Button } from "../components/common/Button";
import { IconButton } from "../components/common/IconButton";
import { LinearGradient } from "expo-linear-gradient";
import { api } from "../lib/api";
import type { AuthUser, FeedPost } from "../types";

interface MyProfileScreenProps {
  user: AuthUser;
  onOpenSettings: () => void;
  onOpenAsk: () => void;
  onOpenPost?: (postId: string, options?: { openComments?: boolean }) => void;
}

type ProfileTab = "posts" | "shares" | "saved";

const SHARE_PREFIX = "Chia sẻ bài viết của ";

function isSharedPost(post: FeedPost) {
  return String(post.content || "").startsWith(SHARE_PREFIX);
}

function normalizeSharedContent(post: FeedPost) {
  const raw = String(post.content || "");
  if (!raw.startsWith(SHARE_PREFIX)) return raw;
  const parts = raw.split("\n");
  return parts.slice(1).join("\n").trim() || raw;
}

export function MyProfileScreen({
  user,
  onOpenSettings,
  onOpenAsk,
  onOpenPost,
}: MyProfileScreenProps) {
  const { colors } = useAppTheme();
  const [activeTab, setActiveTab] = useState<ProfileTab>("posts");
  const [isLoading, setIsLoading] = useState(true);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [savedPosts, setSavedPosts] = useState<FeedPost[]>([]);
  const [isLoadingSaved, setIsLoadingSaved] = useState(true);
  const [status, setStatus] = useState("");

  const loadPosts = useCallback(async () => {
    setStatus("");
    try {
      const res = await api.listUserPosts(user.id);
      setPosts(res.posts || []);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Không thể tải hồ sơ");
    } finally {
      setIsLoading(false);
    }
  }, [user.id]);

  const loadSavedPosts = useCallback(async () => {
    try {
      const res = await api.listSavedPosts();
      setSavedPosts(res.posts || []);
    } catch {
      /* silent */
    } finally {
      setIsLoadingSaved(false);
    }
  }, []);

  // Tải khi vào tab và mỗi lần quay về; spinner chỉ hiện ở lần đầu.
  // Bài đã lưu tải cùng lúc để số liệu "Đã lưu" đúng ngay (không chờ mở tab).
  useFocusEffect(
    useCallback(() => {
      void loadPosts();
      void loadSavedPosts();
    }, [loadPosts, loadSavedPosts]),
  );

  useEffect(() => {
    if (activeTab === "saved") {
      void loadSavedPosts();
    }
  }, [activeTab, loadSavedPosts]);

  const ownPosts = useMemo(
    () => posts.filter((post) => !isSharedPost(post)),
    [posts],
  );
  const sharedPosts = useMemo(
    () => posts.filter((post) => isSharedPost(post)),
    [posts],
  );

  const data = activeTab === "posts" ? ownPosts : activeTab === "shares" ? sharedPosts : savedPosts;
  const loading = activeTab === "saved" ? isLoadingSaved : isLoading;

  const TABS: { key: ProfileTab; label: string; icon: IconName }[] = [
    { key: "posts",  label: "Bài viết",  icon: "document" },
    { key: "shares", label: "Chia sẻ",   icon: "share" },
    { key: "saved",  label: "Đã lưu",    icon: "bookmark" },
  ];

  return (
    <View className="flex-1 bg-background">
      <TopBar
        title="Hồ sơ"
        variant="large"
        rightAction={
          <IconButton icon="settings" variant="surface" onPress={onOpenSettings} accessibilityLabel="Cài đặt" iconSize={20} />
        }
      />

      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 12, paddingBottom: 100 }}
        ListHeaderComponent={
          <>
            {/* Ảnh bìa gradient + avatar đè lên */}
            <Card size="none" className="mb-3 overflow-hidden">
              <LinearGradient
                colors={[colors.accentFrom, colors.accentTo]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ height: 110 }}
              />
              <View className="items-center px-4 pb-5" style={{ marginTop: -48 }}>
                <Avatar name={user.fullName} avatarUrl={user.avatarUrl} size="xl" ring />
                <Text className="mt-3 text-xl font-extrabold text-foreground text-center">{user.fullName}</Text>
                <Text className="text-sm text-muted-foreground mt-0.5">{user.email || user.phone || "Tài khoản ZChat"}</Text>

                <View className="flex-row self-stretch mt-5">
                  {[
                    { label: "Bài viết", value: ownPosts.length },
                    { label: "Chia sẻ", value: sharedPosts.length },
                    { label: "Đã lưu", value: savedPosts.length },
                  ].map((stat, index) => (
                    <View key={stat.label} className={`flex-1 items-center ${index > 0 ? "border-l border-border" : ""}`}>
                      <Text className="text-xl font-extrabold text-foreground">{stat.value}</Text>
                      <Text className="text-xs text-muted-foreground mt-0.5">{stat.label}</Text>
                    </View>
                  ))}
                </View>

                <View className="self-stretch mt-5">
                  <Button title="Chỉnh sửa hồ sơ" variant="soft" leftIcon="edit" onPress={onOpenSettings} size="sm" />
                  <View className="h-2" />
                  <Button title="Hỏi ẩn danh" variant="secondary" leftIcon="ask" onPress={onOpenAsk} size="sm" />
                </View>
              </View>
            </Card>

            <View className="mb-3">
              <SegmentedControl
                options={TABS.map((tab) => ({ value: tab.key, label: tab.label, icon: tab.icon }))}
                value={activeTab}
                onChange={setActiveTab}
              />
            </View>

            {status ? (
              <View className="flex-row items-center bg-danger-soft rounded-2xl px-4 py-3 mb-3">
                <Icon name="alert" size={18} color={colors.danger} style={{ marginRight: 8 }} />
                <Text className="text-danger text-sm flex-1">{status}</Text>
              </View>
            ) : null}
          </>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            className="mb-2.5 rounded-2xl bg-surface border border-border px-4 py-3.5"
            activeOpacity={0.8}
            onPress={() => onOpenPost?.(item.id)}
          >
            <View className="flex-row items-center justify-between mb-1">
              <Text className="text-xs text-primary font-semibold">
                {new Date(item.createdAt).toLocaleDateString("vi-VN")} ·{" "}
                {item.visibility === "private" ? "Riêng tư" : item.visibility === "friends" ? "Bạn bè" : "Công khai"}
              </Text>
              <Icon name="forward" size={14} color={colors.mutedForeground} />
            </View>
            <Text className="text-sm text-foreground" numberOfLines={4}>
              {activeTab === "shares"
                ? normalizeSharedContent(item) || "Bài viết chia sẻ"
                : item.content || "Bài viết có media"}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              icon={activeTab === "shares" ? "share" : activeTab === "saved" ? "bookmark" : "document"}
              title={
                activeTab === "shares"
                  ? "Chưa có bài viết chia sẻ"
                  : activeTab === "saved"
                    ? "Chưa có bài viết đã lưu"
                    : "Chưa có bài viết nào"
              }
              subtitle={
                activeTab === "shares"
                  ? "Hãy chia sẻ bài viết để hiển thị ở đây."
                  : activeTab === "saved"
                    ? "Lưu bài viết từ bảng tin để xem lại sau."
                    : "Hãy đăng bài để bắt đầu hồ sơ cá nhân."
              }
            />
          ) : (
            <View className="py-8 items-center">
              <ActivityIndicator color={colors.primary} />
            </View>
          )
        }
      />
    </View>
  );
}
