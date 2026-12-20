import React, { useState } from "react";
import { View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { api } from "../../lib/api";
import { profileThemeColors } from "../../theme/profileThemes";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import { Text } from "../common/Text";

/** Ô gửi câu hỏi ẩn danh trên hồ sơ người khác. */
export function AskBox({ username, displayName, theme }: { username: string; displayName: string; theme: string }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const send = async () => {
    setBusy(true);
    setError("");
    try {
      await api.sendQuestion(username, text.trim());
      setText("");
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không gửi được câu hỏi");
    } finally {
      setBusy(false);
    }
  };

  return (
    <LinearGradient colors={profileThemeColors(theme)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 24, padding: 16, marginTop: 12 }}>
      <Text className="text-base font-bold text-white mb-3">Hỏi {displayName} ẩn danh</Text>
      {sent ? (
        <View>
          <Text className="text-sm text-white mb-3">Đã gửi. Nếu {displayName} trả lời, câu trả lời sẽ hiện trên trang cá nhân.</Text>
          <Button title="Hỏi câu khác" variant="secondary" size="sm" onPress={() => setSent(false)} />
        </View>
      ) : (
        <>
          <Input
            value={text}
            onChangeText={setText}
            placeholder="Viết điều bạn muốn hỏi…"
            accessibilityLabel="Câu hỏi ẩn danh"
            multiline
            maxLength={300}
            error={error || undefined}
            style={{ marginBottom: 10 }}
          />
          <Button title="Gửi ẩn danh" variant="secondary" size="sm" loading={busy} disabled={text.trim().length < 2} onPress={() => void send()} />
          <Text className="text-xs text-white mt-3">
            {displayName} không biết ai gửi. ZChat lưu mã thiết bị và tài khoản của bạn để chặn người quấy rối; chỉ kiểm duyệt viên xem được tài khoản gửi khi câu hỏi bị báo cáo.
          </Text>
        </>
      )}
    </LinearGradient>
  );
}
