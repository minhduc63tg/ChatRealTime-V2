import React, { useCallback, useEffect, useState } from "react";
import { useAppTheme } from "../theme";
import { TouchableOpacity, View, FlatList, RefreshControl } from "react-native";
import { Text } from "../components/common/Text";
import { Icon } from "../components/common/Icon";
import { TopBar } from "../components/common/TopBar";
import { IconButton } from "../components/common/IconButton";
import { EmptyState } from "../components/common/EmptyState";
import { NotificationItem } from "../components/notifications/NotificationItem";
import { api, authStore, getSocket } from "../lib";
import { targetFromPushData, type PushTarget } from "../lib/push";
import type { Notification } from "../types";
import { Alert } from "../lib/alert";

interface NotificationsScreenProps {
  onBack: () => void;
  onOpenTarget: (target: PushTarget) => void;
}

export function NotificationsScreen({ onBack, onOpenTarget }: NotificationsScreenProps) {
  const { colors } = useAppTheme();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.notifications();
      setNotifications(res.notifications || []);
    } catch {
      /* silent */
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const timer = setInterval(() => {
      load();
    }, 15000);

    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    const token = authStore.getTokens()?.accessToken;
    if (!token) return;

    const socket = getSocket(token);
    const onRealtimeNotification = (payload: any) => {
      const next: Notification = {
        id: String(payload?.id || Date.now()),
        type: payload?.type ? String(payload.type) : "general",
        title: String(payload?.title || "Thông báo"),
        body: payload?.body ? String(payload.body) : undefined,
        isRead: Boolean(payload?.isRead ?? payload?.is_read ?? false),
        is_read: Boolean(payload?.isRead ?? payload?.is_read ?? false),
        meta: payload?.meta || null,
        createdAt: String(payload?.createdAt || new Date().toISOString()),
      };

      setNotifications((prev) => {
        const deduped = prev.filter((item) => item.id !== next.id);
        return [next, ...deduped];
      });
    };

    socket.on("notification:new", onRealtimeNotification);
    return () => {
      socket.off("notification:new", onRealtimeNotification);
    };
  }, []);

  const handleDeleteNotification = useCallback((item: Notification) => {
    Alert.alert("Xóa thông báo", "Bạn muốn xóa thông báo này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          try {
            await api.deleteNotification(item.id);
            setNotifications((prev) => prev.filter((n) => n.id !== item.id));
          } catch {
            /* silent */
          }
        },
      },
    ]);
  }, []);

  const handleReadAll = useCallback(async () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true, is_read: true })));
    try {
      await api.readAllNotifications();
    } catch {
      void load();
    }
  }, [load]);

  const handlePressNotification = (item: Notification) => {
    if (!(item.isRead ?? item.is_read)) {
      // Mở màn ngay, không chờ server đánh dấu xong.
      setNotifications((prev) =>
        prev.map((entry) => (entry.id === item.id ? { ...entry, isRead: true, is_read: true } : entry)),
      );
      void api.readNotification(item.id).catch(() => undefined);
    }

    // meta của thông báo trong app cùng dạng với dữ liệu thông báo đẩy.
    const { targetId, ...meta } = item.meta || {};
    const postId = meta.postId || (typeof targetId === "string" ? targetId : undefined);
    const target = targetFromPushData({ ...meta, postId, type: item.type });
    if (target.kind !== "notifications") onOpenTarget(target);
  };

  return (
    <View className="flex-1 bg-background">
      <TopBar
        title="Thông báo"
        leftAction={{ label: "Quay lại", onPress: onBack }}
        rightAction={
          notifications.some((item) => !(item.isRead ?? item.is_read)) ? (
            <IconButton icon="checkAll" variant="soft" onPress={() => void handleReadAll()} accessibilityLabel="Đánh dấu tất cả đã đọc" iconSize={20} />
          ) : undefined
        }
      />
      <FlatList
        data={notifications}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingHorizontal: 8, paddingTop: 8, paddingBottom: 100 }}
        renderItem={({ item }) => (
          <View className="flex-row items-center mb-1">
            <View className="flex-1">
              <NotificationItem notification={item} onPress={() => handlePressNotification(item)} />
            </View>
            <IconButton
              icon="close"
              size={36}
              iconSize={18}
              color={colors.mutedForeground}
              onPress={() => handleDeleteNotification(item)}
              accessibilityLabel={`Xóa thông báo ${item.title}`}
            />
          </View>
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              icon="bell"
              title="Không có thông báo nào"
              subtitle="Bạn sẽ nhận thông báo khi có hoạt động mới"
            />
          ) : null
        }
      />
    </View>
  );
}
