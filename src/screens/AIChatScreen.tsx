import React, { useCallback, useEffect, useRef, useState } from "react";
import { useAppTheme } from "../theme";
import {
  View,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  ActivityIndicator,
  Animated,
} from "react-native";
import { Text, TextInput } from "../components/common/Text";
import { Icon } from "../components/common/Icon";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TopBar } from "../components/common/TopBar";
import { IconButton } from "../components/common/IconButton";
import { Chip } from "../components/common/Chip";
import { LinearGradient } from "expo-linear-gradient";
import { api } from "../lib/api";
import { Alert } from "../lib/alert";

interface ChatMessage {
  id: string;
  role: "user" | "ai";
  text: string;
  createdAt: string;
}

interface AIChatScreenProps {
  onExit?: () => void;
}

const WELCOME_MSG: ChatMessage = {
  id: "welcome",
  role: "ai",
  text: "Xin chào! Tôi là ZChat AI — trợ lý thông minh của bạn. Hỏi tôi bất cứ điều gì về cách dùng ZChat nhé!",
  createdAt: new Date().toISOString(),
};

function formatTime(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

function TypingDots() {
  const { colors } = useAppTheme();
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = (dot: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 300, useNativeDriver: true }),
          Animated.delay(600),
        ]),
      );
    const a1 = anim(dot1, 0);
    const a2 = anim(dot2, 200);
    const a3 = anim(dot3, 400);
    a1.start();
    a2.start();
    a3.start();
    return () => { a1.stop(); a2.stop(); a3.stop(); };
  }, [dot1, dot2, dot3]);

  return (
    <View className="flex-row items-center gap-1">
      {[dot1, dot2, dot3].map((dot, i) => (
        <Animated.View
          key={i}
          style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.mutedForeground, opacity: dot }}
        />
      ))}
    </View>
  );
}

export function AIChatScreen({ onExit }: AIChatScreenProps) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MSG]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const flatListRef = useRef<FlatList>(null);

  const handleSummarize = useCallback(async () => {
    const chatMessages = messages
      .filter((m) => m.id !== "welcome" && m.text !== "__typing__")
      .map((m) => ({
        sender: m.role === "user" ? "Bạn" : "Trợ lý AI",
        content: m.text,
        timestamp: m.createdAt,
      }))
      .filter((m) => m.content.trim());
    if (chatMessages.length === 0) return;
    setIsSending(true);
    try {
      const res = await api.summarizeChat(chatMessages);
      setMessages((prev) => [
        ...prev,
        {
          id: `summary-${Date.now()}`,
          role: "ai",
          text: `📋 Tóm tắt cuộc trò chuyện:\n\n${res.summary}`,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch {
      // ignore
    } finally {
      setIsSending(false);
    }
  }, [messages]);

  const handleLongPressAI = useCallback((msg: ChatMessage) => {
    Alert.alert("Dịch tin nhắn", "Dịch sang tiếng Việt?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Dịch",
        onPress: async () => {
          try {
            const res = await api.translateMessage(msg.text, "vi");
            setMessages((prev) => [
              ...prev,
              {
                id: `trans-${Date.now()}`,
                role: "ai",
                text: `🌐 Bản dịch:\n${res.translatedText}`,
                createdAt: new Date().toISOString(),
              },
            ]);
          } catch {
            // ignore
          }
        },
      },
    ]);
  }, []);

  useEffect(() => {
    api
      .aiHistory()
      .then((res) => {
        const rawHistory: any[] = Array.isArray(res)
          ? res
          : (res as any)?.messages || (res as any)?.history || [];
        if (rawHistory.length > 0) {
          const mapped: ChatMessage[] = rawHistory.map((item: any, idx: number) => ({
            id: `hist-${idx}`,
            role: (item.role === "user" ? "user" : "ai") as "user" | "ai",
            text: String(item.text || item.content || ""),
            createdAt: item.createdAt || new Date().toISOString(),
          }));
          setMessages([WELCOME_MSG, ...mapped]);
        }
      })
      .catch(() => { /* ignore */ })
      .finally(() => setIsLoadingHistory(false));
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages]);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || isSending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text,
      createdAt: new Date().toISOString(),
    };

    const historyForAI = messages
      .filter((m) => m.id !== "welcome")
      .slice(-10)
      .map((m) => ({ role: m.role === "user" ? ("user" as const) : ("model" as const), text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsSending(true);

    const typingId = `typing-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { id: typingId, role: "ai", text: "__typing__", createdAt: new Date().toISOString() },
    ]);

    try {
      const res = await api.aiChat(text, historyForAI);
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: "ai",
        text: res.reply || "Xin lỗi, tôi không hiểu câu hỏi này.",
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => prev.filter((m) => m.id !== typingId).concat(aiMsg));
    } catch {
      setMessages((prev) =>
        prev.filter((m) => m.id !== typingId).concat({
          id: `err-${Date.now()}`,
          role: "ai",
          text: "⚠️ Không thể kết nối AI lúc này. Vui lòng thử lại sau.",
          createdAt: new Date().toISOString(),
        }),
      );
    } finally {
      setIsSending(false);
    }
  }, [input, isSending, messages]);

  const renderItem = ({ item }: { item: ChatMessage }) => {
    const isUser = item.role === "user";
    const isTyping = item.text === "__typing__";

    return (
      <View className={`flex-row mb-2.5 px-3 ${isUser ? "justify-end" : "justify-start"}`}>
        {!isUser && (
          <LinearGradient
            colors={[colors.accentFrom, colors.accentTo]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", marginRight: 8, alignSelf: "flex-end" }}
          >
            <Icon name="sparkles" active size={16} color={colors.primaryForeground} />
          </LinearGradient>
        )}

        <View style={{ maxWidth: "75%" }}>
          <TouchableOpacity
            activeOpacity={0.85}
            onLongPress={!isUser && !isTyping ? () => handleLongPressAI(item) : undefined}
            delayLongPress={500}
            className={`px-[14px] py-[10px] ${
              isUser
                ? "bg-primary rounded-[20px] rounded-br-[6px]"
                : "bg-surface-secondary rounded-[20px] rounded-bl-[6px]"
            }`}
          >
            {isTyping ? (
              <TypingDots />
            ) : (
              <Text className={`text-[15px] leading-[22px] ${isUser ? "text-primary-foreground" : "text-foreground"}`}>
                {item.text}
              </Text>
            )}
          </TouchableOpacity>
          {!isTyping && (
            <Text className={`text-[10px] text-muted-foreground mt-0.5 ${isUser ? "text-right" : "text-left"}`}>
              {formatTime(item.createdAt)}
            </Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior="padding"
      keyboardVerticalOffset={0}
    >
      <TopBar
        title="ZChat AI"
        subtitle="Trợ lý luôn sẵn sàng"
        onBack={onExit}
        rightAction={
          <IconButton
            icon="document"
            variant="soft"
            size={36}
            iconSize={18}
            onPress={() => { void handleSummarize(); }}
            disabled={isSending || messages.length <= 1}
            accessibilityLabel="Tóm tắt cuộc trò chuyện"
          />
        }
      />

      {/* Gợi ý ban đầu */}
      {messages.length === 1 && !isLoadingHistory && (
        <View className="px-4 pt-3 pb-1">
          <Text className="text-xs text-muted-foreground mb-2 font-semibold">Gợi ý câu hỏi</Text>
          <View className="flex-row flex-wrap" style={{ gap: 8 }}>
            {[
              "Hướng dẫn đăng bài viết",
              "Cách kết bạn?",
              "Tính năng nhắn tin nhóm",
              "Cách thay đổi mật khẩu?",
            ].map((q) => (
              <Chip key={q} label={q} icon="sparkles" onPress={() => setInput(q)} />
            ))}
          </View>
        </View>
      )}

      {/* Danh sách tin nhắn */}
      {isLoadingHistory ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 16 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
        />
      )}

      {/* Input box */}
      <View
        className="flex-row items-end px-3 pt-2.5 bg-surface border-t border-border gap-2"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}
      >
        <TextInput
          className="flex-1 bg-surface-secondary rounded-[22px] px-4 py-2.5 text-[15px] text-foreground"
          style={{ minHeight: 44, maxHeight: 120 }}
          placeholder="Nhắn tin với AI..."
          placeholderTextColor={colors.mutedForeground}
          value={input}
          onChangeText={setInput}
          multiline
          onSubmitEditing={handleSend}
          returnKeyType="send"
          editable={!isSending}
        />
        <TouchableOpacity
          onPress={handleSend}
          disabled={!input.trim() || isSending}
          accessibilityRole="button"
          accessibilityLabel="Gửi câu hỏi"
          activeOpacity={0.8}
          style={{ opacity: !input.trim() && !isSending ? 0.45 : 1 }}
        >
          <LinearGradient
            colors={[colors.accentFrom, colors.accentTo]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" }}
          >
            {isSending ? (
              <ActivityIndicator size="small" color={colors.primaryForeground} />
            ) : (
              <Icon name="send" size={19} color={colors.primaryForeground} style={{ marginLeft: 2 }} />
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
