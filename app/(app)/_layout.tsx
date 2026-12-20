import React, { useEffect } from "react";
import { Stack } from "expo-router";
import { onPushOpened, registerForPush } from "../../src/lib/push";
import { openPushTarget } from "../../src/navigation/routes";
import { CallProvider } from "../../src/providers/CallProvider";
import { useSession } from "../../src/providers/SessionProvider";
import { UnreadProvider } from "../../src/providers/UnreadProvider";
import { useAppTheme } from "../../src/theme";
import type { AuthUser } from "../../src/types";

/** Màn mở thẳng từ link vẫn có thanh tab nằm dưới để quay lại. */
export const unstable_settings = { anchor: "(tabs)" };

export default function AppLayout() {
  const { user } = useSession();
  // Đang đăng xuất: guard ở layout gốc sắp gỡ cả nhóm này.
  if (!user) return null;
  return <SignedInApp user={user} />;
}

function SignedInApp({ user }: { user: AuthUser }) {
  const { colors } = useAppTheme();

  useEffect(() => {
    void registerForPush();
    // Bấm vào thông báo → mở đúng màn.
    return onPushOpened(openPushTarget);
  }, [user.id]);

  return (
    <UnreadProvider>
      <CallProvider user={user}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Screen name="(tabs)" />
          {/* Mỗi hội thoại chỉ có một màn: hai bản chồng nhau sẽ rời phòng socket của nhau khi đóng. */}
          <Stack.Screen name="conversation/[id]" dangerouslySingular />
          <Stack.Screen name="notifications" dangerouslySingular />
          <Stack.Screen name="ask" dangerouslySingular />
        </Stack>
      </CallProvider>
    </UnreadProvider>
  );
}
