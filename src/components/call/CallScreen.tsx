import React from "react";
import { useAppTheme } from "../../theme";
import { Modal, TouchableOpacity, View } from "react-native";
import { Text } from "../common/Text";
import { Icon } from "../common/Icon";
import { BlurView } from "expo-blur";
import { isCallSupported, requireWebRTC } from "../../lib/native-call";

type RTCViewProps = React.ComponentProps<typeof import("react-native-webrtc").RTCView>;

// Nạp RTCView lười: trong Expo Go (không có WebRTC) chỉ hiển thị khung trống.
function RTCView(props: RTCViewProps) {
  if (!isCallSupported) return <View style={[{ backgroundColor: "#18181b" }, props.style as any]} />;
  const NativeRTCView = requireWebRTC().RTCView;
  return <NativeRTCView {...props} />;
}
import type { CallType, RemoteStreamEntry } from "../../lib/call-webrtc";

type RemoteMediaState = Record<number, { micMuted?: boolean; cameraOff?: boolean }>;

type CallScreenProps = {
  visible: boolean;
  callType: CallType;
  mode: "private" | "group";
  title: string;
  statusText: string;
  localStream: { toURL: () => string } | null;
  remoteStreams: RemoteStreamEntry[];
  remoteMedia: RemoteMediaState;
  participantNames: Record<number, string>;
  micMuted: boolean;
  cameraOff: boolean;
  speakerOn: boolean;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onSwitchCamera: () => void;
  onToggleSpeaker: () => void;
  onEnd: () => void;
};

function initialsOf(name: string): string {
  const parts = String(name || "?").trim().split(/\s+/);
  const first = parts[0]?.[0] || "?";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

function AvatarTile({ name, label }: { name: string; label?: string }) {
  return (
    <View className="flex-1 items-center justify-center bg-zinc-800">
      <View className="w-20 h-20 rounded-full bg-zinc-600 items-center justify-center">
        <Text className="text-2xl font-bold text-white">{initialsOf(name)}</Text>
      </View>
      {label ? (
        <Text className="mt-3 text-sm text-zinc-300">{label}</Text>
      ) : null}
    </View>
  );
}

export function CallScreen({
  visible,
  callType,
  mode,
  title,
  statusText,
  localStream,
  remoteStreams,
  remoteMedia,
  participantNames,
  micMuted,
  cameraOff,
  speakerOn,
  onToggleMic,
  onToggleCamera,
  onSwitchCamera,
  onToggleSpeaker,
  onEnd,
}: CallScreenProps) {
  const { colors } = useAppTheme();
  const isVideo = callType === "video";
  const isGroup = mode === "group";

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onEnd}>
      <View className="flex-1 bg-black">
        {/* Header */}
        {/* Header nền mờ (màn cuộc gọi luôn tối nên dùng màu cố định) */}
        <BlurView
          intensity={40}
          tint="dark"
          experimentalBlurMethod="dimezisBlurView"
          style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 10, paddingTop: 48, paddingBottom: 14, paddingHorizontal: 16, backgroundColor: "rgba(0,0,0,0.25)" }}
        >
          <Text className="text-white text-lg font-bold text-center" numberOfLines={1} accessibilityRole="header">
            {title}
          </Text>
          <Text className="text-white/70 text-xs text-center mt-0.5">{statusText}</Text>
        </BlurView>

        {/* Vùng video / avatar */}
        <View className="flex-1">
          {!isVideo ? (
            <AvatarTile name={title} label={statusText} />
          ) : remoteStreams.length === 0 ? (
            <AvatarTile name={title} label="Đang chờ kết nối..." />
          ) : isGroup ? (
            <View className="flex-1 flex-row flex-wrap pt-20">
              {remoteStreams.map((entry) => {
                const off = remoteMedia[entry.userId]?.cameraOff;
                const name = participantNames[entry.userId] || "Thành viên";
                return (
                  <View
                    key={entry.userId}
                    className="w-1/2 h-1/2 p-0.5"
                  >
                    {off ? (
                      <AvatarTile name={name} />
                    ) : (
                      <RTCView
                        streamURL={entry.stream.toURL()}
                        style={{ flex: 1, backgroundColor: "#18181b" }}
                        objectFit="cover"
                      />
                    )}
                  </View>
                );
              })}
            </View>
          ) : remoteMedia[remoteStreams[0].userId]?.cameraOff ? (
            <AvatarTile name={title} label="Đã tắt camera" />
          ) : (
            <RTCView
              streamURL={remoteStreams[0].stream.toURL()}
              style={{ flex: 1 }}
              objectFit="cover"
            />
          )}

          {/* Local preview (PiP) — chỉ khi gọi video và đang bật camera */}
          {isVideo && localStream && !cameraOff ? (
            <View className="absolute right-3 top-24 w-28 h-40 rounded-xl overflow-hidden border border-white/30">
              <RTCView
                streamURL={localStream.toURL()}
                style={{ flex: 1 }}
                objectFit="cover"
                mirror
                zOrder={1}
              />
            </View>
          ) : null}
        </View>

        {/* Thanh điều khiển */}
        <BlurView
          intensity={50}
          tint="dark"
          experimentalBlurMethod="dimezisBlurView"
          style={{ position: "absolute", bottom: 0, left: 0, right: 0, paddingBottom: 40, paddingTop: 18, paddingHorizontal: 16, borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: "hidden", backgroundColor: "rgba(0,0,0,0.3)" }}
        >
          <View className="flex-row items-center justify-center">
            <ControlButton
              icon={micMuted ? "micOff" : "mic"}
              active={!micMuted}
              danger={micMuted}
              onPress={onToggleMic}
              label={micMuted ? "Bật micro" : "Tắt micro"}
            />
            {isVideo ? (
              <ControlButton
                icon={cameraOff ? "videoOff" : "video"}
                active={!cameraOff}
                danger={cameraOff}
                onPress={onToggleCamera}
                label={cameraOff ? "Bật camera" : "Tắt camera"}
              />
            ) : null}
            {isVideo ? (
              <ControlButton icon="cameraSwitch" active onPress={onSwitchCamera} label="Đổi camera" />
            ) : null}
            <ControlButton
              icon="speaker"
              active={speakerOn}
              onPress={onToggleSpeaker}
              label={speakerOn ? "Tắt loa ngoài" : "Bật loa ngoài"}
            />
            <TouchableOpacity
              className="w-16 h-16 rounded-full bg-red-600 items-center justify-center mx-2"
              onPress={onEnd}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Kết thúc cuộc gọi"
            >
              <Icon name="callEnd" active size={28} color="#ffffff" style={{ transform: [{ rotate: "135deg" }] }} />
            </TouchableOpacity>
          </View>
        </BlurView>
      </View>
    </Modal>
  );
}

function ControlButton({
  icon,
  active,
  danger,
  onPress,
  label,
}: {
  icon: React.ComponentProps<typeof Icon>["name"];
  active?: boolean;
  danger?: boolean;
  onPress: () => void;
  label: string;
}) {
  // Màn cuộc gọi luôn tối: nút "đang tắt" dùng nền trắng + icon đỏ cố định, không theo theme.
  const bg = danger ? "bg-white" : active ? "bg-white/25" : "bg-white/10";
  const color = danger ? "#dc2626" : "#ffffff";
  return (
    <TouchableOpacity
      className={`w-14 h-14 rounded-full items-center justify-center mx-2 ${bg}`}
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Icon name={icon} size={22} color={color} />
    </TouchableOpacity>
  );
}
