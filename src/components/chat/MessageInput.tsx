import React from "react";
import { Pressable, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useAppTheme } from "../../theme";
import { TextInput } from "../common/Text";
import { Icon } from "../common/Icon";
import { IconButton } from "../common/IconButton";

interface MessageInputProps {
  /** Nút thêm ở đầu hàng (gợi ý, nhãn dán). */
  leading?: React.ReactNode;
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  onPickImage?: () => void;
  onPickFile?: () => void;
  placeholder?: string;
  disabled?: boolean;
  disableAttachments?: boolean;
}

/** Thanh soạn tin: nút ảnh/tệp, ô nhập dạng viên thuốc (tự giãn tới ~5 dòng), nút gửi tròn gradient. */
export function MessageInput({
  leading,
  value,
  onChangeText,
  onSend,
  onPickImage,
  onPickFile,
  placeholder = "Nhắn tin...",
  disabled = false,
  disableAttachments = false,
}: MessageInputProps) {
  const { colors } = useAppTheme();
  const attachDisabled = disabled || disableAttachments;
  const canSend = !disabled && value.trim().length > 0;

  return (
    <View className="flex-row items-end px-1 py-2">
      {leading}
      <IconButton
        icon="images"
        onPress={onPickImage}
        disabled={attachDisabled || !onPickImage}
        accessibilityLabel="Gửi ảnh hoặc video"
        color={colors.primary}
        size={36}
      />
      <IconButton
        icon="attach"
        onPress={onPickFile}
        disabled={attachDisabled || !onPickFile}
        accessibilityLabel="Gửi tệp"
        color={colors.primary}
        size={36}
      />
      <View className="flex-1 bg-surface-secondary rounded-3xl px-4 mx-1 justify-center" style={{ minHeight: 42 }}>
        <TextInput
          className="text-[15px] text-foreground"
          style={{ maxHeight: 120, paddingVertical: 9 }}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          selectionColor={colors.primary}
          value={value}
          onChangeText={onChangeText}
          multiline
          editable={!disabled}
          accessibilityLabel="Nội dung tin nhắn"
        />
      </View>
      <Pressable
        onPress={onSend}
        disabled={!canSend}
        accessibilityRole="button"
        accessibilityLabel="Gửi tin nhắn"
        accessibilityState={{ disabled: !canSend }}
        style={({ pressed }) => ({ opacity: !canSend ? 0.45 : pressed ? 0.8 : 1, marginLeft: 2 })}
      >
        <LinearGradient
          colors={[colors.accentFrom, colors.accentTo]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" }}
        >
          <Icon name="send" size={19} color={colors.primaryForeground} style={{ marginLeft: 2 }} />
        </LinearGradient>
      </Pressable>
    </View>
  );
}
