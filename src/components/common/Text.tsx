import React, { forwardRef } from "react";
import {
  StyleSheet,
  Text as RNText,
  TextInput as RNTextInput,
  type TextInputProps,
  type TextProps,
} from "react-native";
import { fontFamilyForWeight, normalizeWeight, weightFromClassName } from "../../theme/typography";

/**
 * Text/TextInput dùng font Be Vietnam Pro.
 * React Native không kế thừa font từ gốc và mỗi độ đậm là một file font riêng, nên component này
 * đọc độ đậm từ className (font-semibold, font-bold...) hoặc style.fontWeight rồi gán đúng fontFamily.
 * fontWeight được đặt về "normal" vì độ đậm đã nằm trong file font (tránh tô đậm giả trên Android).
 *
 * Dùng thay cho Text/TextInput của react-native trong toàn bộ app.
 */
function resolveFontStyle(className: string | undefined, style: TextProps["style"], defaultWeight = 400) {
  const flat = StyleSheet.flatten(style) || {};
  if (flat.fontFamily) return null; // style tự chỉ định font (ví dụ monospace) → giữ nguyên
  const weight = normalizeWeight(flat.fontWeight) ?? weightFromClassName(className) ?? defaultWeight;
  return { fontFamily: fontFamilyForWeight(weight), fontWeight: "normal" as const };
}

export const Text = forwardRef<RNText, TextProps>(function Text(props, ref) {
  const fontStyle = resolveFontStyle(props.className, props.style);
  return <RNText ref={ref} {...props} style={fontStyle ? [props.style, fontStyle] : props.style} />;
});

export const TextInput = forwardRef<RNTextInput, TextInputProps>(function TextInput(props, ref) {
  const fontStyle = resolveFontStyle(props.className, props.style);
  return <RNTextInput ref={ref} {...props} style={fontStyle ? [props.style, fontStyle] : props.style} />;
});

// Kiểu cùng tên để code cũ như `useRef<TextInput>(null)` vẫn dùng được (ref trỏ tới instance gốc).
export type Text = RNText;
export type TextInput = RNTextInput;
