import React, { createContext, useContext, useEffect, useMemo, useRef } from "react";
import { ActivityIndicator, Modal, TouchableOpacity, View } from "react-native";
import { CallScreen } from "../components/call/CallScreen";
import { Icon } from "../components/common/Icon";
import { Text } from "../components/common/Text";
import { useWebRTCCall, type StartCallParams } from "../hooks/useWebRTCCall";
import { api, authStore, getSocket } from "../lib";
import { useAppTheme } from "../theme";
import type { AuthUser, Conversation } from "../types";

type CallValue = {
  startCall: (params: StartCallParams) => Promise<void>;
  /** Đang có cuộc gọi đến, gọi đi hoặc đang nói chuyện. */
  isBusy: boolean;
};

const CallContext = createContext<CallValue | null>(null);

export function useCall(): CallValue {
  const value = useContext(CallContext);
  if (!value) throw new Error("useCall phải nằm trong CallProvider");
  return value;
}

/** Cuộc gọi nằm ở gốc app nên nhận được và giữ được dù người dùng đang ở màn nào. */
export function CallProvider({ user, children }: { user: AuthUser; children: React.ReactNode }) {
  const { colors } = useAppTheme();
  // Để tra tên người gọi và biết hội thoại là nhóm hay 1-1.
  const conversationsRef = useRef<Conversation[]>([]);

  useEffect(() => {
    const load = () => {
      api
        .listConversations()
        .then((res) => {
          conversationsRef.current = res.conversations || [];
        })
        .catch(() => undefined);
    };
    load();
    const token = authStore.getTokens()?.accessToken;
    if (!token) return;
    const socket = getSocket(token);
    socket.on("conversation:updated", load);
    socket.on("conversation:members", load);
    return () => {
      socket.off("conversation:updated", load);
      socket.off("conversation:members", load);
    };
  }, []);

  const call = useWebRTCCall({ user, conversationsRef });
  const isBusy = Boolean(call.activeCall || call.outgoingCall || call.incomingCall);
  // Giữ nguyên value để màn bên dưới không vẽ lại mỗi giây theo đồng hồ cuộc gọi.
  const value = useMemo(() => ({ startCall: call.startCall, isBusy }), [call.startCall, isBusy]);

  return (
    <CallContext.Provider value={value}>
      {children}

      <Modal
        visible={Boolean(call.outgoingCall)}
        transparent
        animationType="fade"
        onRequestClose={call.cancelOutgoing}
      >
        <View className="flex-1 bg-overlay items-center justify-center px-6">
          <View className="w-full rounded-2xl bg-surface border border-border p-5">
            <View className="w-12 h-12 rounded-full bg-primary/15 items-center justify-center self-center mb-3">
              <Icon
                name={call.outgoingCall?.callType === "voice" ? "call" : "video"}
                size={22}
                color={colors.primary}
              />
            </View>
            <Text className="text-base font-bold text-foreground text-center mb-1">
              {call.outgoingCall?.callType === "voice"
                ? "Đang gọi thoại..."
                : "Đang gọi video..."}
            </Text>
            <Text className="text-sm text-muted-foreground text-center mb-4">
              {call.outgoingCall?.title || "Cuộc trò chuyện"}
            </Text>

            <View className="items-center mb-4">
              <ActivityIndicator color={colors.primary} />
            </View>

            <TouchableOpacity
              className="h-11 rounded-xl border border-danger/30 bg-danger-soft items-center justify-center"
              onPress={call.cancelOutgoing}
              activeOpacity={0.85}
            >
              <Text className="text-danger font-semibold">Hủy cuộc gọi</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={Boolean(call.incomingCall)}
        transparent
        animationType="fade"
        onRequestClose={call.declineIncoming}
      >
        <View className="flex-1 bg-overlay items-center justify-center px-6">
          <View className="w-full rounded-2xl bg-surface border border-border p-5">
            <View className="w-12 h-12 rounded-full bg-primary/15 items-center justify-center self-center mb-3">
              <Icon
                name={call.incomingCall?.callType === "voice" ? "call" : "video"}
                size={22}
                color={colors.primary}
              />
            </View>
            <Text className="text-base font-bold text-foreground text-center mb-1">
              {call.incomingCall?.callType === "voice"
                ? "Cuộc gọi thoại đến"
                : "Cuộc gọi video đến"}
            </Text>
            <Text className="text-sm text-muted-foreground text-center mb-5">
              {call.incomingCall?.fromUserName || "Người dùng"} đang gọi cho bạn
            </Text>

            <View className="flex-row items-center">
              <TouchableOpacity
                className="flex-1 h-11 rounded-xl border border-danger/30 bg-danger-soft items-center justify-center mr-2"
                onPress={call.declineIncoming}
                activeOpacity={0.85}
              >
                <Text className="text-danger font-semibold">Từ chối</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 h-11 rounded-xl bg-primary items-center justify-center ml-2"
                onPress={() => {
                  void call.acceptIncoming();
                }}
                activeOpacity={0.85}
              >
                <Text className="text-white font-semibold">Nhận</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <CallScreen
        visible={call.isInCall}
        callType={call.activeCall?.callType || "video"}
        mode={call.activeCall?.mode || "private"}
        title={call.activeCall?.title || "Cuộc gọi"}
        statusText={call.statusText}
        localStream={call.localStream}
        remoteStreams={call.remoteStreams}
        remoteMedia={call.remoteMedia}
        participantNames={call.participantNames}
        micMuted={call.micMuted}
        cameraOff={call.cameraOff}
        speakerOn={call.speakerOn}
        onToggleMic={call.toggleMic}
        onToggleCamera={() => {
          void call.toggleCamera();
        }}
        onSwitchCamera={call.switchCamera}
        onToggleSpeaker={call.toggleSpeaker}
        onEnd={call.hangup}
      />
    </CallContext.Provider>
  );
}
