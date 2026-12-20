import React from "react";
import { Tabs } from "expo-router";
import { AppNavigator } from "../../../src/navigation/AppNavigator";
import { useCurrentUser } from "../../../src/providers/SessionProvider";
import { useUnread } from "../../../src/providers/UnreadProvider";
import { useAppTheme } from "../../../src/theme";

export default function TabsLayout() {
  const user = useCurrentUser();
  const unread = useUnread();
  const { colors } = useAppTheme();

  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
      tabBar={({ state, navigation }) => {
        const route = state.routes[state.index].name;
        return (
          <AppNavigator
            activeTab={route === "index" ? "feed" : route}
            onTabChange={(key) => navigation.navigate(key === "feed" ? "index" : key)}
            userRole={user.role}
            badges={{ messages: unread.messages }}
          />
        );
      }}
    >
      <Tabs.Screen name="index" />
    </Tabs>
  );
}
