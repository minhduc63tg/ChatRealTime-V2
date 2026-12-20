import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, Switch, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useAppTheme } from "../../theme";
import { PROFILE_THEMES, profileThemeColors } from "../../theme/profileThemes";
import { api } from "../../lib/api";
import type { UserSettings } from "../../types";
import { Button } from "../common/Button";
import { Card } from "../common/Card";
import { IconButton } from "../common/IconButton";
import { Input } from "../common/Input";
import { Text } from "../common/Text";

const MAX_LINKS = 5;
type LinkRow = { key: number; title: string; url: string };

const ELIGIBILITY_NOTE = {
  ok: "Ai có liên kết trang của bạn cũng gửi được câu hỏi mà không hiện tên. Chỉ câu bạn trả lời mới công khai.",
  missing_dob: "Cần có ngày sinh để dùng tính năng này. Điền ngày sinh ở mục Thông tin cá nhân rồi lưu.",
  under_age: "Tính năng này chỉ dành cho người từ 18 tuổi.",
};

/** Sửa trang cá nhân (tiểu sử, đang nghe, liên kết, màu) và bật/tắt nhận câu hỏi ẩn danh. */
export function BioEditCard({ dateOfBirth }: { dateOfBirth?: string | null }) {
  const { colors } = useAppTheme();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [bio, setBio] = useState("");
  const [nowPlaying, setNowPlaying] = useState("");
  const [theme, setTheme] = useState("violet");
  const [links, setLinks] = useState<LinkRow[]>([]);
  const [busy, setBusy] = useState<"form" | "ask" | null>(null);
  const [status, setStatus] = useState("");
  const filled = useRef(false);

  const fill = useCallback((s: UserSettings) => {
    filled.current = true;
    setSettings(s);
    setBio(s.bio || "");
    setNowPlaying(s.nowPlaying || "");
    setTheme(s.profileTheme);
    setLinks(s.profileLinks.map((link, key) => ({ key, ...link })));
  }, []);

  const load = useCallback(async () => {
    setStatus("");
    try {
      const s = await api.getPrivacySettings();
      // Lần tải sau (vừa đổi ngày sinh) chỉ cập nhật điều kiện, không đè phần đang soạn dở.
      if (filled.current) setSettings(s);
      else fill(s);
    } catch (err) {
      if (!filled.current) setStatus(err instanceof Error ? err.message : "Không tải được thông tin");
    }
  }, [fill]);

  useEffect(() => {
    void load();
  }, [load, dateOfBirth]);

  const save = async () => {
    setBusy("form");
    setStatus("");
    try {
      const profileLinks = links.filter((l) => l.url.trim() || l.title.trim()).map(({ title, url }) => ({ title: title.trim(), url: url.trim() }));
      fill(await api.updatePrivacySettings({ bio, nowPlaying, profileTheme: theme, profileLinks }));
      setStatus("Đã cập nhật trang cá nhân");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Cập nhật thất bại");
    } finally {
      setBusy(null);
    }
  };

  const toggleAsk = async (value: boolean) => {
    setBusy("ask");
    setStatus("");
    try {
      setSettings(await api.updatePrivacySettings({ allowAnonymousQuestions: value }));
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Cập nhật thất bại");
    } finally {
      setBusy(null);
    }
  };

  const setLink = (key: number, patch: Partial<LinkRow>) => setLinks((rows) => rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  const eligibility = settings?.anonymousQuestionsEligibility || "ok";

  return (
    <Card style={{ marginBottom: 12 }}>
      <Text className="text-base font-bold text-foreground mb-1">Trang cá nhân</Text>
      <Text className="text-xs text-muted-foreground mb-3">Tiểu sử, liên kết và màu sắc trên trang công khai của bạn.</Text>

      {!settings ? (
        status ? (
          <Button title="Thử lại" variant="secondary" size="sm" onPress={() => void load()} />
        ) : (
          <ActivityIndicator color={colors.primary} />
        )
      ) : (
        <>
          <Input label="Tiểu sử" value={bio} onChangeText={setBio} multiline maxLength={160} hint={`${bio.length}/160`} />
          <Input label="Đang nghe" icon="music" placeholder="Tên bài hát – ca sĩ" value={nowPlaying} onChangeText={setNowPlaying} maxLength={80} />

          <Text className="text-sm font-semibold text-foreground mb-1.5">Liên kết</Text>
          {links.map((link, index) => (
            <View key={link.key} className="flex-row items-start">
              <View className="flex-1">
                <Input placeholder="Tiêu đề" accessibilityLabel={`Tiêu đề liên kết ${index + 1}`} value={link.title} onChangeText={(title) => setLink(link.key, { title })} maxLength={40} style={{ marginBottom: 6 }} />
                <Input
                  placeholder="vidu.com/trang-cua-ban"
                  accessibilityLabel={`Địa chỉ liên kết ${index + 1}`}
                  value={link.url}
                  onChangeText={(url) => setLink(link.key, { url })}
                  maxLength={300}
                  keyboardType="url"
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={{ marginBottom: 14 }}
                />
              </View>
              <IconButton icon="trash" accessibilityLabel={`Bỏ liên kết ${index + 1}`} onPress={() => setLinks((rows) => rows.filter((row) => row.key !== link.key))} />
            </View>
          ))}
          {links.length < MAX_LINKS ? (
            <Button
              title="Thêm liên kết"
              variant="soft"
              size="sm"
              leftIcon="add"
              fullWidth={false}
              onPress={() => setLinks((rows) => [...rows, { key: Math.max(-1, ...rows.map((r) => r.key)) + 1, title: "", url: "" }])}
            />
          ) : (
            <Text className="text-xs text-muted-foreground">Tối đa {MAX_LINKS} liên kết.</Text>
          )}

          <Text className="text-sm font-semibold text-foreground mt-4 mb-2">Màu trang</Text>
          <View className="flex-row flex-wrap mb-4" accessibilityRole="radiogroup">
            {Object.entries(PROFILE_THEMES).map(([key, { label }]) => (
              <Pressable key={key} onPress={() => setTheme(key)} accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: theme === key }}>
                <View className="items-center mr-3 mb-2">
                  <View style={{ padding: 3, borderRadius: 26, borderWidth: 2, borderColor: theme === key ? colors.primary : "transparent" }}>
                    <LinearGradient colors={profileThemeColors(key)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 42, height: 42, borderRadius: 21 }} />
                  </View>
                  <Text className="text-xs text-muted-foreground mt-1">{label}</Text>
                </View>
              </Pressable>
            ))}
          </View>

          <Button title="Lưu trang cá nhân" onPress={() => void save()} loading={busy === "form"} />

          <View className="flex-row items-center justify-between pt-4 mt-4 border-t border-border">
            <View className="flex-1 pr-3">
              <Text className="text-sm font-semibold text-foreground">Nhận câu hỏi ẩn danh</Text>
              <Text className="text-xs text-muted-foreground mt-0.5">{ELIGIBILITY_NOTE[eligibility]}</Text>
            </View>
            {busy === "ask" ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Switch
                value={settings.allowAnonymousQuestions}
                onValueChange={(value) => void toggleAsk(value)}
                disabled={eligibility !== "ok"}
                accessibilityLabel="Nhận câu hỏi ẩn danh"
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.primaryForeground}
              />
            )}
          </View>
        </>
      )}
      {status ? (
        <Text className="text-sm text-foreground mt-3" accessibilityLiveRegion="polite">
          {status}
        </Text>
      ) : null}
    </Card>
  );
}
