import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  View,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { useFonts } from "expo-font";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "./src/global.css";
import { AskInboxScreen } from "./src/screens/AskInboxScreen";
import { AuthScreen } from "./src/screens/AuthScreen";
import { FeedScreen } from "./src/screens/FeedScreen";
import { ConversationListScreen } from "./src/screens/ConversationListScreen";
import { ConversationScreen } from "./src/screens/ConversationScreen";
import { NotificationsScreen } from "./src/screens/NotificationsScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { UserProfileScreen } from "./src/screens/UserProfileScreen";
import { SearchScreen } from "./src/screens/SearchScreen";
import { AIChatScreen } from "./src/screens/AIChatScreen";
import { FriendsScreen } from "./src/screens/FriendsScreen";
import { MyProfileScreen } from "./src/screens/MyProfileScreen";
import { AdminScreen } from "./src/screens/admin/AdminScreen";
import { ModeratorScreen } from "./src/screens/moderator/ModeratorScreen";
import { AppNavigator } from "./src/navigation/AppNavigator";
import { Loading } from "./src/components/common/Loading";
import { api } from "./src/lib";
import type { AuthUser } from "./src/types";
import { ThemeProvider, appFonts, useAppTheme } from "./src/theme";
import { useUnreadCounts } from "./src/hooks/useUnreadCounts";
import { onPushOpened, registerForPush } from "./src/lib/push";
import { CallProvider } from "./src/providers/CallProvider";
import { SessionProvider, useSession } from "./src/providers/SessionProvider";

export default function App() {
  const [fontsLoaded, fontError] = useFonts(appFonts);
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        {/* Lỗi tải font vẫn cho vào app (dùng font hệ thống) thay vì treo màn chờ. */}
        <SessionProvider>
          {fontsLoaded || fontError ? <AppContent /> : <BootScreen />}
        </SessionProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

/** Màn chờ khi chưa có font: không dùng Text để tránh cảnh báo font chưa đăng ký. */
function BootScreen() {
  const { colors } = useAppTheme();
  return (
    <View className="flex-1 items-center justify-center bg-background">
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

function AppContent() {
  const { user, isRestoring, setUser, login, logout } = useSession();
  const [activeTab, setActiveTab] = useState("feed");
  const [feedFocusPostId, setFeedFocusPostId] = useState<string | null>(null);
  const [feedOpenCommentsPostId, setFeedOpenCommentsPostId] = useState<
    string | null
  >(null);
  const [openConversationId, setOpenConversationId] = useState<string | null>(null);
  const [profileRoute, setProfileRoute] = useState<{
    userId: number;
    returnTab: string;
  } | null>(null);
  const [askReturnTab, setAskReturnTab] = useState("profile");
  const [aiReturnTab, setAiReturnTab] = useState("feed");
  const [searchInitialQuery, setSearchInitialQuery] = useState<string | undefined>(undefined);
  // Số chưa đọc cho badge thanh tab; tải lại mỗi khi đổi tab (ví dụ sau khi đọc tin).
  const unread = useUnreadCounts(Boolean(user), activeTab);

  // Push: đăng ký token khi đã đăng nhập (mỗi lần mở app, để cập nhật token mới nhất).
  useEffect(() => {
    if (user) void registerForPush();
  }, [user]);

  // Bấm vào thông báo → mở đúng màn.
  useEffect(() => {
    if (!user) return;
    return onPushOpened((target) => {
      if (target.kind === "post") {
        setFeedFocusPostId(target.postId);
        setFeedOpenCommentsPostId(target.openComments ? target.postId : null);
        setActiveTab("feed");
      } else if (target.kind === "conversation") {
        setOpenConversationId(target.conversationId);
        setActiveTab("messages");
      } else if (target.kind === "friends") {
        setActiveTab("friends");
      } else if (target.kind === "ask") {
        setAskReturnTab("notifications");
        setActiveTab("ask");
      } else {
        setActiveTab("notifications");
      }
    });
  }, [user]);

  const handleLogin = useCallback(
    (loggedInUser: AuthUser) => {
      login(loggedInUser);
      setOpenConversationId(null);
      setActiveTab("feed");
    },
    [login],
  );

  const openPostInFeed = useCallback(
    (postId: string, options?: { openComments?: boolean }) => {
      setFeedFocusPostId(postId);
      setFeedOpenCommentsPostId(options?.openComments ? postId : null);
      setActiveTab("feed");
    },
    [],
  );

  const handleFeedRouteConsumed = useCallback(() => {
    setFeedFocusPostId(null);
    setFeedOpenCommentsPostId(null);
  }, []);

  const openDirectMessage = useCallback(async (userId: number) => {
    setProfileRoute(null);
    setOpenConversationId(null);
    setActiveTab("messages");
    try {
      const res = await api.createDirectConversation(userId);
      setOpenConversationId(res.conversation.id);
    } catch (err) {
      Alert.alert("Không thể tạo hội thoại", err instanceof Error ? err.message : "Vui lòng thử lại");
    }
  }, []);

  const closeConversation = useCallback(() => setOpenConversationId(null), []);

  const openUserProfile = useCallback(
    (userId: number) => {
      if (!user) return;
      if (userId === user.id) {
        setProfileRoute(null);
        setActiveTab("profile");
        return;
      }
      setProfileRoute({ userId, returnTab: activeTab });
      setActiveTab("user-profile");
    },
    [activeTab, user],
  );

  const handleBackFromUserProfile = useCallback(() => {
    setActiveTab(profileRoute?.returnTab || "friends");
    setProfileRoute(null);
  }, [profileRoute]);

  const handleTabChange = useCallback((tab: string) => {
    setProfileRoute(null);
    setOpenConversationId(null);
    setActiveTab(tab);
  }, []);

  const openAsk = useCallback((returnTab: string) => {
    setAskReturnTab(returnTab);
    setActiveTab("ask");
  }, []);

  const openAIChat = useCallback(
    (returnTab: string) => {
      setAiReturnTab(returnTab);
      setActiveTab("ai-chat");
    },
    [],
  );

  if (isRestoring) {
    return <Loading message="Đang khôi phục phiên..." />;
  }

  if (!user) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  const renderScreen = () => {
    switch (activeTab) {
      case "feed":
        return (
          <FeedScreen
            user={user}
            onLogout={logout}
            onOpenAIChat={() => openAIChat("feed")}
            onOpenNotifications={() => handleTabChange("notifications")}
            notificationCount={unread.notifications}
            focusPostId={feedFocusPostId}
            openCommentsPostId={feedOpenCommentsPostId}
            onRouteConsumed={handleFeedRouteConsumed}
            onHashtagPress={(tag) => {
              setSearchInitialQuery(tag);
              handleTabChange("search");
            }}
          />
        );
      case "search":
        return (
          <SearchScreen
            user={user}
            onOpenPost={openPostInFeed}
            onOpenUserProfile={openUserProfile}
            onOpenAIChat={() => openAIChat("search")}
            initialQuery={searchInitialQuery}
            onQueryConsumed={() => setSearchInitialQuery(undefined)}
          />
        );
      case "messages":
        return openConversationId ? (
          <ConversationScreen
            key={openConversationId}
            user={user}
            conversationId={openConversationId}
            onBack={closeConversation}
            onOpenUserProfile={openUserProfile}
            onOpenPost={openPostInFeed}
          />
        ) : (
          <ConversationListScreen user={user} onOpenConversation={setOpenConversationId} />
        );
      case "friends":
        return (
          <FriendsScreen
            user={user}
            onMessageFriend={openDirectMessage}
            onOpenUserProfile={openUserProfile}
          />
        );
      case "ai-chat":
        return (
          <AIChatScreen
            onExit={() => {
              setActiveTab(aiReturnTab || "feed");
            }}
          />
        );
      case "user-profile":
        return profileRoute ? (
          <UserProfileScreen
            currentUser={user}
            userId={profileRoute.userId}
            onBack={handleBackFromUserProfile}
            onMessageUser={openDirectMessage}
            onOpenPost={openPostInFeed}
          />
        ) : (
          <FriendsScreen
            user={user}
            onMessageFriend={openDirectMessage}
            onOpenUserProfile={openUserProfile}
          />
        );
      case "notifications":
        return <NotificationsScreen onOpenPost={openPostInFeed} onOpenAsk={() => openAsk("notifications")} />;
      case "ask":
        return <AskInboxScreen user={user} onBack={() => setActiveTab(askReturnTab)} onOpenSettings={() => setActiveTab("profile-settings")} />;
      case "profile":
        return (
          <MyProfileScreen
            user={user}
            onOpenSettings={() => setActiveTab("profile-settings")}
            onOpenAsk={() => openAsk("profile")}
            onOpenPost={openPostInFeed}
          />
        );
      case "profile-settings":
        return (
          <ProfileScreen
            user={user}
            onLogout={logout}
            onUserUpdated={(nextUser) => setUser(nextUser)}
            onBack={() => setActiveTab("profile")}
          />
        );
      case "admin":
        return <AdminScreen user={user} />;
      case "mod":
        return <ModeratorScreen user={user} />;
      default:
        return (
          <FeedScreen
            user={user}
            onLogout={logout}
            onOpenAIChat={() => openAIChat("feed")}
            focusPostId={feedFocusPostId}
            openCommentsPostId={feedOpenCommentsPostId}
            onRouteConsumed={handleFeedRouteConsumed}
          />
        );
    }
  };

  const hideNavigator = activeTab === "ai-chat" || (activeTab === "messages" && Boolean(openConversationId));

  return (
    <CallProvider user={user}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View className="flex-1 bg-background">
          {renderScreen()}
          {!hideNavigator ? (
            <AppNavigator
              activeTab={activeTab === "profile-settings" || activeTab === "ask" ? "profile" : activeTab}
              onTabChange={handleTabChange}
              userRole={user?.role}
              badges={{ messages: unread.messages }}
            />
          ) : null}
        </View>
      </TouchableWithoutFeedback>
    </CallProvider>
  );
}
