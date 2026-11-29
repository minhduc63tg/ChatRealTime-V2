import React, { forwardRef, useState } from "react";
import { Pressable, View, type TextInputProps, type ViewStyle } from "react-native";
import { useAppTheme } from "../../theme";
import { Icon, isIconName } from "./Icon";
import { Text, TextInput } from "./Text";

interface InputProps extends Omit<TextInputProps, "style" | "onChangeText" | "value"> {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  /** Tên icon (khuyên dùng, ví dụ "mail", "lock") hoặc emoji cũ. */
  icon?: string;
  error?: string;
  /** Dòng gợi ý dưới ô nhập (ẩn khi có lỗi). */
  hint?: string;
  /** Phần tử bên phải (nút, đơn vị...). Bị thay bằng nút ẩn/hiện khi secureTextEntry. */
  rightElement?: React.ReactNode;
  style?: ViewStyle;
}

/**
 * Ô nhập liệu: nền surface-secondary, viền tím khi focus, nền đỏ nhạt khi lỗi.
 * Ô mật khẩu có nút ẩn/hiện. Nhận mọi prop của TextInput (keyboardType, autoComplete, returnKeyType...).
 */
export const Input = forwardRef<TextInput, InputProps>(function Input(
  { label, value, onChangeText, icon, error, hint, rightElement, style, secureTextEntry = false, multiline = false, onFocus, onBlur, ...inputProps },
  ref,
) {
  const { colors } = useAppTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [showText, setShowText] = useState(false);

  const stateClass = error
    ? "border-danger bg-danger-soft"
    : isFocused
      ? "border-primary bg-surface"
      : "border-transparent bg-surface-secondary";
  const iconColor = error ? colors.danger : isFocused ? colors.primary : colors.mutedForeground;

  return (
    <View className="mb-4" style={style}>
      {label ? <Text className="text-sm font-semibold text-foreground mb-1.5">{label}</Text> : null}
      <View
        className={`flex-row rounded-2xl border-[1.5px] px-4 ${multiline ? "items-start py-3" : "items-center"} ${stateClass}`}
        style={multiline ? { minHeight: 110 } : { height: 52 }}
      >
        {icon ? (
          isIconName(icon) ? (
            <Icon name={icon} size={20} color={iconColor} style={{ marginRight: 10 }} />
          ) : (
            <Text className="text-base mr-2.5">{icon}</Text>
          )
        ) : null}
        <TextInput
          ref={ref}
          className="flex-1 text-[15px] text-foreground"
          style={multiline ? { minHeight: 84, paddingTop: 0 } : { height: "100%" }}
          placeholderTextColor={colors.mutedForeground}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry && !showText}
          multiline={multiline}
          textAlignVertical={multiline ? "top" : "center"}
          selectionColor={colors.primary}
          accessibilityLabel={inputProps.accessibilityLabel ?? label ?? inputProps.placeholder}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          {...inputProps}
        />
        {secureTextEntry ? (
          <Pressable
            onPress={() => setShowText((v) => !v)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={showText ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            style={{ marginLeft: 8 }}
          >
            <Icon name={showText ? "eyeOff" : "eye"} size={20} color={colors.mutedForeground} />
          </Pressable>
        ) : (
          rightElement
        )}
      </View>
      {error ? (
        <View className="flex-row items-center mt-1.5">
          <Icon name="alert" size={14} color={colors.danger} style={{ marginRight: 4 }} />
          <Text className="text-danger text-xs font-medium flex-1">{error}</Text>
        </View>
      ) : hint ? (
        <Text className="text-muted-foreground text-xs mt-1.5">{hint}</Text>
      ) : null}
    </View>
  );
});
