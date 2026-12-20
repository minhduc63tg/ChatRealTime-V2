import "../src/global.css";
import React from "react";
import { ActivityIndicator, Keyboard, TouchableWithoutFeedback, View } from "react-native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Loading } from "../src/components/common/Loading";
import { SessionProvider, useSession } from "../src/providers/SessionProvider";
import { ThemeProvider, appFonts, useAppTheme } from "../src/theme";

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(appFonts);
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <SessionProvider>
          {/* Lỗi tải font vẫn cho vào app (dùng font hệ thống) thay vì treo màn chờ. */}
          <RootNavigator fontsReady={Boolean(fontsLoaded || fontError)} />
        </SessionProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function RootNavigator({ fontsReady }: { fontsReady: boolean }) {
  const { colors } = useAppTheme();
  const { user, isRestoring } = useSession();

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
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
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
