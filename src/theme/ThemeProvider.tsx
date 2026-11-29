import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Appearance, StatusBar, useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SystemUI from "expo-system-ui";
import { palettes, type ThemeColors } from "./palette";

export type ThemePreference = "system" | "light" | "dark";

const STORAGE_KEY = "ui_theme";

type ThemeContextValue = {
  /** Lựa chọn của người dùng (Sáng / Tối / Theo hệ thống). */
  preference: ThemePreference;
  setPreference: (next: ThemePreference) => void;
  /** Đã đọc xong lựa chọn đã lưu chưa (tránh nháy theme khi mở app). */
  ready: boolean;
};

const ThemeContext = createContext<ThemeContextValue>({
  preference: "system",
  setPreference: () => undefined,
  ready: true,
});

/**
 * Áp dụng lựa chọn bằng Appearance.setColorScheme — cách NativeWind 5 khuyến nghị:
 * react-native-css theo dõi Appearance nên mọi className (bg-surface, text-foreground...) tự đổi,
 * và useColorScheme() của React Native trả đúng chế độ cho màu dạng JS.
 */
function applyPreference(preference: ThemePreference) {
  try {
    Appearance.setColorScheme(preference === "system" ? null : preference);
  } catch {
    // Một số môi trường cũ không hỗ trợ: giữ theo hệ thống.
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>("system");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (cancelled) return;
        const value: ThemePreference = saved === "light" || saved === "dark" ? saved : "system";
        setPreferenceState(value);
        applyPreference(value);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    applyPreference(next);
    void AsyncStorage.setItem(STORAGE_KEY, next).catch(() => undefined);
  }, []);

  const value = useMemo(() => ({ preference, setPreference, ready }), [preference, setPreference, ready]);

  return (
    <ThemeContext.Provider value={value}>
      <ThemedSystemChrome />
      {children}
    </ThemeContext.Provider>
  );
}

/** Màu theme hiện tại + lựa chọn của người dùng. */
export function useAppTheme(): ThemeContextValue & { isDark: boolean; colors: ThemeColors } {
  const context = useContext(ThemeContext);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  return { ...context, isDark, colors: isDark ? palettes.dark : palettes.light };
}

/** Thanh trạng thái + màu nền gốc của cửa sổ (tránh chớp trắng ở chế độ tối). */
function ThemedSystemChrome() {
  const scheme = useColorScheme();
  const colors = scheme === "dark" ? palettes.dark : palettes.light;

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(colors.background).catch(() => undefined);
  }, [colors.background]);

  return (
    <StatusBar
      barStyle={scheme === "dark" ? "light-content" : "dark-content"}
      backgroundColor={colors.background}
    />
  );
}
