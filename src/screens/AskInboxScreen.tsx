import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, View } from "react-native";
import { useAppTheme } from "../theme";
import { ActionSheet, BottomSheet, type ActionSheetItem } from "../components/common/BottomSheet";
import { Button } from "../components/common/Button";
import { Card } from "../components/common/Card";
import { EmptyState } from "../components/common/EmptyState";
import { IconButton } from "../components/common/IconButton";
import { Input } from "../components/common/Input";
import { SegmentedControl } from "../components/common/SegmentedControl";
import { Text } from "../components/common/Text";
import { TopBar } from "../components/common/TopBar";
import { api, authStore, getSocket } from "../lib";
import { shareAnswer, shareProfileLink } from "../lib/share-question";
import type { AuthUser, InboxQuestion, QuestionStatus, UserSettings } from "../types";
import { formatTime } from "../utils";
import { Alert } from "../lib/alert";

interface AskInboxScreenProps {
  user: AuthUser;
  onBack: () => void;
  onOpenSettings: () => void;
}

const EMPTY: Record<QuestionStatus, { title: string; subtitle: string }> = {
  pending: { title: "Chưa có câu hỏi mới", subtitle: "Chia sẻ liên kết trang của bạn để mọi người gửi câu hỏi." },
  answered: { title: "Chưa trả lời câu nào", subtitle: "Câu bạn trả lời sẽ hiện ở đây và trên trang cá nhân." },
  hidden: { title: "Không có câu hỏi bị ẩn", subtitle: "Câu bạn ẩn và câu bị bộ lọc giữ lại nằm ở đây." },
};
const REPORT_REASONS = ["Quấy rối hoặc bắt nạt", "Nội dung phản cảm", "Đe dọa hoặc bạo lực", "Spam", "Khác"];
const NO_COUNTS: Record<QuestionStatus, number> = { pending: 0, answered: 0, hidden: 0 };

const messageOf = (error: unknown) => (error instanceof Error ? error.message : "Có lỗi xảy ra, vui lòng thử lại");

/** Hộp câu hỏi ẩn danh: trả lời, ẩn, chặn, báo cáo, chia sẻ ảnh để đăng story. */
export function AskInboxScreen({ user, onBack, onOpenSettings }: AskInboxScreenProps) {
  const { colors } = useAppTheme();
  const [tab, setTab] = useState<QuestionStatus>("pending");
  const [items, setItems] = useState<InboxQuestion[]>([]);
  const [counts, setCounts] = useState(NO_COUNTS);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [menuFor, setMenuFor] = useState<InboxQuestion | null>(null);
  const [reportFor, setReportFor] = useState<InboxQuestion | null>(null);
  const [showBlocked, setShowBlocked] = useState(false);
  // Đổi tab nhanh: bỏ kết quả của lần tải cũ về muộn.
  const requestId = useRef(0);

  const load = useCallback(
    async (nextPage = 1) => {
      const id = ++requestId.current;
      try {
        const res = await api.askInbox(tab, nextPage);
        if (id !== requestId.current) return;
        setItems((prev) => (nextPage === 1 ? res.questions : [...prev, ...res.questions.filter((q) => !prev.some((p) => p.id === q.id))]));
        setCounts(res.counts);
        setPage(nextPage);
        setTotalPages(res.totalPages);
        setError("");
      } catch (err) {
        if (id === requestId.current) setError(messageOf(err));
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [tab],
  );

  useEffect(() => {
    setLoading(true);
    setItems([]);
    void load();
  }, [load]);

  useEffect(() => {
    api.getPrivacySettings().then(setSettings).catch(() => undefined);
  }, []);

  useEffect(() => {
    const token = authStore.getTokens()?.accessToken;
    if (!token) return;
    const socket = getSocket(token);
    const onNotification = (payload: any) => {
      if (payload?.type === "ask_question") void load();
    };
    socket.on("notification:new", onNotification);
    return () => {
      socket.off("notification:new", onNotification);
    };
  }, [load]);

  const run = useCallback(
    async (action: () => Promise<unknown>, success?: string) => {
      try {
        await action();
        await load();
        if (success) Alert.alert(success);
      } catch (err) {
        Alert.alert("Không thực hiện được", messageOf(err));
      }
    },
    [load],
  );

  const menuActions = (q: InboxQuestion): ActionSheetItem[] => {
    const actions: ActionSheetItem[] = [];
    if (q.status !== "hidden") actions.push({ label: "Ẩn câu hỏi", icon: "eyeOff", onPress: () => void run(() => api.setQuestionStatus(q.id, "hidden")) });
    else if (q.canRestore) actions.push({ label: "Bỏ ẩn", icon: "eye", onPress: () => void run(() => api.setQuestionStatus(q.id, "pending")) });
    actions.push(
      {
        label: "Chặn người gửi",
        icon: "block",
        onPress: () =>
          Alert.alert("Chặn người gửi?", "Người này không gửi được câu hỏi cho bạn nữa. Bạn vẫn không biết họ là ai. Nếu họ là khách và đổi thiết bị hoặc mạng, họ có thể gửi lại.", [
            { text: "Hủy", style: "cancel" },
            { text: "Chặn", style: "destructive", onPress: () => void run(() => api.blockQuestionSender(q.id), "Đã chặn người gửi") },
          ]),
      },
      { label: "Báo cáo", icon: "flag", onPress: () => setReportFor(q) },
      {
        label: "Xóa",
        icon: "trash",
        destructive: true,
        onPress: () =>
          Alert.alert("Xóa câu hỏi?", "Câu hỏi và câu trả lời (nếu có) sẽ bị xóa hẳn, không khôi phục được.", [
            { text: "Hủy", style: "cancel" },
            { text: "Xóa", style: "destructive", onPress: () => void run(() => api.deleteQuestion(q.id)) },
          ]),
      },
    );
    return actions;
  };

  const label = (text: string, key: QuestionStatus) => (counts[key] ? `${text} (${counts[key]})` : text);

  return (
    <View className="flex-1 bg-background">
      <TopBar
        title="Hỏi ẩn danh"
        leftAction={{ label: "Quay lại", onPress: onBack }}
        rightAction={<IconButton icon="block" accessibilityLabel="Người gửi đã chặn" onPress={() => setShowBlocked(true)} iconSize={20} />}
      />
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{ padding: 12, paddingBottom: 100 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void load();
            }}
            tintColor={colors.primary}
          />
        }
        onEndReached={() => {
          if (!loading && page < totalPages) void load(page + 1);
        }}
        ListHeaderComponent={
          <View className="mb-3">
            {settings ? (
              <Card className="mb-3">
                {settings.allowAnonymousQuestions && user.username ? (
                  <>
                    <Text className="text-sm text-foreground mb-3">Mọi người có thể hỏi bạn tại /@{user.username}.</Text>
                    <Button title="Chia sẻ liên kết" variant="soft" size="sm" leftIcon="link" onPress={() => void shareProfileLink(user.username!).catch(() => undefined)} />
                  </>
                ) : settings.anonymousQuestionsEligibility === "under_age" ? (
                  <Text className="text-sm text-foreground">Tính năng này chỉ dành cho người từ 18 tuổi.</Text>
                ) : (
                  <>
                    <Text className="text-sm text-foreground mb-3">Bạn đang tắt nhận câu hỏi ẩn danh.</Text>
                    <Button title="Bật trong Cài đặt" variant="soft" size="sm" onPress={onOpenSettings} />
                  </>
                )}
              </Card>
            ) : null}
            <SegmentedControl
              value={tab}
              onChange={setTab}
              options={[
                { value: "pending", label: label("Mới", "pending") },
                { value: "answered", label: label("Đã trả lời", "answered") },
                { value: "hidden", label: label("Đã ẩn", "hidden") },
              ]}
            />
          </View>
        }
        renderItem={({ item }) => <QuestionCard question={item} username={user.username || ""} onMenu={() => setMenuFor(item)} onChanged={load} />}
        ListEmptyComponent={
          loading ? (
            <View className="py-10">
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : error ? (
            <EmptyState icon="alert" title="Không tải được câu hỏi" subtitle={error} action={{ label: "Thử lại", onPress: () => void load() }} />
          ) : (
            <EmptyState icon="ask" {...EMPTY[tab]} />
          )
        }
      />

      <ActionSheet visible={menuFor !== null} onClose={() => setMenuFor(null)} title="Câu hỏi" actions={menuFor ? menuActions(menuFor) : []} />
      <ActionSheet
        visible={reportFor !== null}
        onClose={() => setReportFor(null)}
        title="Vì sao bạn báo cáo?"
        subtitle="Câu hỏi sẽ được ẩn và chuyển cho kiểm duyệt viên."
        actions={REPORT_REASONS.map((reason) => ({
          label: reason,
          onPress: () => reportFor && void run(() => api.reportQuestion(reportFor.id, reason), "Đã gửi báo cáo"),
        }))}
      />
      <BlockedSheet visible={showBlocked} onClose={() => setShowBlocked(false)} />
    </View>
  );
}

function QuestionCard({ question: q, username, onMenu, onChanged }: { question: InboxQuestion; username: string; onMenu: () => void; onChanged: () => Promise<void> }) {
  const { colors } = useAppTheme();
  const [answer, setAnswer] = useState(q.answer || "");
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState<"answer" | "share" | null>(null);
  const answering = q.status === "pending" || (q.status === "answered" && editing);

  const submit = async () => {
    setBusy("answer");
    try {
      await api.answerQuestion(q.id, answer.trim());
      setEditing(false);
      await onChanged();
    } catch (err) {
      Alert.alert("Không đăng được câu trả lời", messageOf(err));
    } finally {
      setBusy(null);
    }
  };

  const share = async () => {
    setBusy("share");
    try {
      await shareAnswer(username, q.id);
    } catch {
      /* người dùng đóng bảng chia sẻ */
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card className="mb-3">
      {q.status === "hidden" && q.filtered ? (
        <Text className="text-xs text-muted-foreground mb-2">Bộ lọc đã giữ lại{q.filterReason ? `: ${q.filterReason}` : ""}</Text>
      ) : null}
      <View className="flex-row items-start">
        <View className="flex-1 pr-2">
          <Text className="text-base font-bold text-foreground">{q.text}</Text>
          <Text className="text-xs text-muted-foreground mt-0.5">{formatTime(q.createdAt)}</Text>
        </View>
        <IconButton icon="more" accessibilityLabel="Tùy chọn câu hỏi" onPress={onMenu} size={36} iconSize={20} color={colors.mutedForeground} />
      </View>

      {answering ? (
        <View className="mt-3">
          <Input
            value={answer}
            onChangeText={setAnswer}
            multiline
            maxLength={500}
            placeholder="Trả lời công khai trên trang của bạn…"
            accessibilityLabel="Câu trả lời"
            hint={`${answer.length}/500`}
            style={{ marginBottom: 10 }}
          />
          <Button title={editing ? "Lưu câu trả lời" : "Trả lời công khai"} size="sm" loading={busy === "answer"} disabled={answer.trim().length < 2} onPress={() => void submit()} />
          {editing ? (
            <Button
              title="Hủy"
              variant="ghost"
              size="sm"
              onPress={() => {
                setAnswer(q.answer || "");
                setEditing(false);
              }}
            />
          ) : null}
        </View>
      ) : q.answer ? (
        <View className="mt-3 rounded-2xl bg-surface-secondary px-4 py-3">
          <Text className="text-sm text-foreground">{q.answer}</Text>
        </View>
      ) : null}

      {q.status === "answered" && !editing ? (
        <View className="flex-row mt-3 gap-2">
          <View className="flex-1">
            <Button title="Chia sẻ ảnh" variant="soft" size="sm" leftIcon="image" loading={busy === "share"} disabled={!username} onPress={() => void share()} />
          </View>
          <Button title="Sửa" variant="secondary" size="sm" fullWidth={false} onPress={() => setEditing(true)} />
        </View>
      ) : null}
    </Card>
  );
}

function BlockedSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { colors } = useAppTheme();
  const [rows, setRows] = useState<Array<{ id: string; excerpt: string; createdAt: string }> | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!visible) return;
    setError("");
    api
      .blockedQuestionSenders()
      .then(setRows)
      .catch((err) => setError(messageOf(err)));
  }, [visible]);

  const unblock = async (id: string) => {
    try {
      await api.unblockQuestionSender(id);
      setRows((list) => list?.filter((row) => row.id !== id) || null);
    } catch (err) {
      setError(messageOf(err));
    }
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Người gửi đã chặn">
      <View className="px-5 pb-4">
        {error ? <Text className="text-sm text-danger mb-2">{error}</Text> : null}
        {rows === null && !error ? <ActivityIndicator color={colors.primary} /> : null}
        {rows && !rows.length ? <Text className="text-sm text-muted-foreground py-4 text-center">Bạn chưa chặn người gửi nào.</Text> : null}
        {rows?.map((row) => (
          <View key={row.id} className="flex-row items-center py-2">
            <View className="flex-1 pr-3">
              <Text className="text-sm text-foreground" numberOfLines={2}>
                Người gửi câu “{row.excerpt}”
              </Text>
              <Text className="text-xs text-muted-foreground">{formatTime(row.createdAt)}</Text>
            </View>
            <Button title="Bỏ chặn" variant="secondary" size="sm" fullWidth={false} onPress={() => void unblock(row.id)} />
          </View>
        ))}
      </View>
    </BottomSheet>
  );
}
