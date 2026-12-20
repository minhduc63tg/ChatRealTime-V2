import "../src/global.css";
import React, { useEffect, useRef } from "react";
import { ActivityIndicator, Linking, Platform, TouchableWithoutFeedback, View } from "react-native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { DialogHost } from "../src/components/common/DialogHost";
import { Loading } from "../src/components/common/Loading";
import { appPathFromUrl, enterApp, initialUrl } from "../src/navigation/pendingLink";
import { SessionProvider, useSession } from "../src/providers/SessionProvider";
import { ThemeProvider, appFonts, useAppTheme } from "../src/theme";
import { dismissKeyboard } from "../src/utils/keyboard";

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(appFonts);
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <SessionProvider>
          {/* Lỗi tải font vẫn cho vào app (dùng font hệ thống) thay vì treo màn chờ. */}
          <RootNavigator fontsReady={Boolean(fontsLoaded || fontError)} />
          <DialogHost />
        </SessionProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function RootNavigator({ fontsReady }: { fontsReady: boolean }) {
  const { colors } = useAppTheme();
  const { user, isRestoring } = useSession();
  const userRef = useRef(user);
  userRef.current = user;
  const signedOutRef = useRef(false);
  const pendingPathRef = useRef<string | null>(null);

  // Link mở lúc chưa đăng nhập: nhớ lại để mở sau khi đăng nhập xong.
  useEffect(() => {
    const remember = (url: string | null) => {
      const path = appPathFromUrl(url);
      if (path && !userRef.current) pendingPathRef.current = path;
    };
    void initialUrl.then(remember);
    if (Platform.OS === "web") return; // Web: mở link khác là tải lại trang.
    const subscription = Linking.addEventListener("url", ({ url }) => remember(url));
    return () => subscription.remove();
  }, []);

  // Vừa đăng nhập: guard đổi sang (app) mà không kèm màn con, Expo Router sẽ lấy màn đầu tiên
  // trong nhóm (ai-chat) làm URL. Chuyển hẳn về Bảng tin để URL khớp màn, rồi mở link đang chờ (nếu có).
  // Khôi phục phiên thì không đụng tới, để link mở thẳng vẫn giữ đúng màn.
  useEffect(() => {
    if (isRestoring) return;
    if (!user) {
      signedOutRef.current = true;
      return;
    }
    const path = pendingPathRef.current;
    pendingPathRef.current = null;
    if (!signedOutRef.current) return;
    signedOutRef.current = false;
    enterApp(path);
  }, [user, isRestoring]);

  // Màn chờ khi chưa có font: không dùng Text để tránh cảnh báo font chưa đăng ký.
  if (!fontsReady) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }
  if (isRestoring) return <Loading message="Đang khôi phục phiên..." />;

  return (
    <TouchableWithoutFeedback onPress={dismissKeyboard} accessible={false}>
      <View className="flex-1 bg-background">
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Protected guard={Boolean(user)}>
            <Stack.Screen name="(app)" />
          </Stack.Protected>
          <Stack.Protected guard={!user}>
            <Stack.Screen name="login" />
          </Stack.Protected>
        </Stack>
      </View>
    </TouchableWithoutFeedback>
  );
}
