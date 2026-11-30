import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../../theme";
import { Text } from "../common/Text";
import { Icon } from "../common/Icon";
import { SegmentedControl } from "../common/SegmentedControl";
import { Input } from "../common/Input";
import { Button } from "../common/Button";
import { DatePickerField } from "../common/DatePickerField";
import { api } from "../../lib/api";
import { authStore } from "../../lib/auth";
import type { AuthUser } from "../../types";

type AuthMode = "login" | "register" | "verify" | "forgot" | "reset";

interface AuthFormProps {
  onLogin: (user: AuthUser) => void;
}

const modeSubtitle: Record<AuthMode, string> = {
  login: "Chào mừng bạn quay trở lại",
  register: "Tạo tài khoản miễn phí",
  verify: "Kiểm tra hộp thư của bạn",
  forgot: "Nhập thông tin để lấy lại tài khoản",
  reset: "Đặt mật khẩu mới cho tài khoản",
};

const GENDER_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "male", label: "Nam" },
  { value: "female", label: "Nữ" },
  { value: "other", label: "Khác" },
];

function dobToApiFormat(dob: string): string | undefined {
  if (dob.length !== 10) return undefined;
  const [dd, mm, yyyy] = dob.split("/");
  if (!dd || !mm || !yyyy || yyyy.length !== 4) return undefined;
  return `${yyyy}-${mm}-${dd}`;
}

export function AuthForm({ onLogin }: AuthFormProps) {
  const { colors, isDark } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<AuthMode>("login");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const resetForms = () => {
    setError("");
    setSuccess("");
    setPassword("");
    setConfirmPassword("");
    setCode("");
    setNewPassword("");
  };

  const handleLogin = async () => {
    if (!emailOrPhone.trim() || !password) {
      setError("Vui lòng nhập đầy đủ thông tin");
      return;
    }
    setIsLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await api.login({ emailOrPhone: emailOrPhone.trim(), password });
      await authStore.setTokens({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
      });
      onLogin(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đăng nhập thất bại");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!fullName.trim()) {
      setError("Vui lòng nhập họ và tên");
      return;
    }
    if (!emailOrPhone.trim()) {
      setError("Vui lòng nhập email hoặc số điện thoại");
      return;
    }
    if (password.length < 8) {
      setError("Mật khẩu tối thiểu 8 ký tự");
      return;
    }
    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess("");
    try {
      const registerRes = await api.register({
        emailOrPhone: emailOrPhone.trim(),
        password,
        fullName: fullName.trim(),
        dateOfBirth: dobToApiFormat(dateOfBirth),
        gender: gender || undefined,
      });

      // Nếu backend yêu cầu xác thực OTP → chuyển sang bước verify
      if (registerRes.requiresVerification || registerRes.otpSent) {
        setMode("verify");
        setSuccess(
          registerRes.message ||
            `Mã xác thực đã gửi tới ${emailOrPhone.trim()}`,
        );
        return;
      }

      // Không cần OTP → auto-login
      const res = await api.login({
        emailOrPhone: emailOrPhone.trim(),
        password,
      });
      await authStore.setTokens({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
      });
      onLogin(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đăng ký thất bại. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!code) {
      setError("Vui lòng nhập mã OTP");
      return;
    }
    setIsLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await api.verifyRegistration({ emailOrPhone, code });
      await authStore.setTokens({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
      });
      onLogin(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xác thực thất bại");
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgot = async () => {
    if (!emailOrPhone.trim()) {
      setError("Vui lòng nhập email hoặc số điện thoại");
      return;
    }
    setIsLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await api.forgotPassword(emailOrPhone.trim());
      setSuccess(
        res.message + (res.resetCode ? ` (Demo: ${res.resetCode})` : ""),
      );
      if (res.resetCode) setCode(res.resetCode);
      setMode("reset");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gửi yêu cầu thất bại");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = async () => {
    if (!code || !newPassword) {
      setError("Vui lòng nhập mã và mật khẩu mới");
      return;
    }
    if (newPassword.length < 8) {
      setError("Mật khẩu tối thiểu 8 ký tự");
      return;
    }
    setIsLoading(true);
    setError("");
    setSuccess("");
    try {
      await api.resetPassword({ emailOrPhone, code, newPassword });
      setSuccess("Đặt lại mật khẩu thành công");
      setTimeout(() => {
        setMode("login");
        resetForms();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đặt lại thất bại");
    } finally {
      setIsLoading(false);
    }
  };

  const modeTitle: Record<AuthMode, string> = {
    login: "Đăng nhập",
    register: "Đăng ký",
    verify: "Xác thực OTP",
    forgot: "Quên mật khẩu",
    reset: "Đặt lại mật khẩu",
  };

  const showTabs = mode === "login" || mode === "register";

  const goTo = (next: AuthMode) => {
    setMode(next);
    resetForms();
  };

  /** Liên kết dạng chữ (Quên mật khẩu?, Quay về đăng nhập...). */
  const TextLink = ({ label, onPress }: { label: string; onPress: () => void }) => (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="link" style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
      <Text className="text-primary font-semibold text-sm">{label}</Text>
    </Pressable>
  );

  return (
    <KeyboardAvoidingView className="flex-1 bg-background" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header thương hiệu: gradient tím + logo */}
        <LinearGradient
          colors={[colors.accentFrom, colors.accentTo]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ paddingTop: insets.top + 36, paddingBottom: 72, paddingHorizontal: 24 }}
        >
          {/* Vòng tròn trang trí */}
          <View className="absolute rounded-full bg-white/10" style={{ width: 220, height: 220, top: -60, right: -70 }} />
          <View className="absolute rounded-full bg-white/10" style={{ width: 120, height: 120, bottom: -30, left: -30 }} />
          <View className="w-14 h-14 rounded-2xl bg-white/20 items-center justify-center mb-4">
            <Icon name="chat" active size={30} color={colors.primaryForeground} />
          </View>
          <Text className="text-white text-4xl font-extrabold">ZChat</Text>
          <Text className="text-white/85 text-[15px] mt-1">Kết nối mọi lúc, mọi nơi</Text>
        </LinearGradient>

        {/* Thẻ form đè lên header */}
        <View className="px-4 -mt-12">
          <View
            className={`bg-surface rounded-3xl p-5 ${isDark ? "border border-border" : ""}`}
            style={!isDark ? { shadowColor: colors.foreground, shadowOpacity: 0.08, shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 4 } : undefined}
          >
            {showTabs ? (
              <View className="mb-5">
                <SegmentedControl
                  options={[
                    { value: "login", label: "Đăng nhập" },
                    { value: "register", label: "Đăng ký" },
                  ]}
                  value={mode as "login" | "register"}
                  onChange={(next) => goTo(next)}
                />
              </View>
            ) : (
              <Pressable onPress={() => goTo("login")} hitSlop={8} accessibilityRole="button" accessibilityLabel="Quay về đăng nhập">
                <View className="flex-row items-center mb-3 -ml-1">
                  <Icon name="back" size={20} color={colors.primary} />
                  <Text className="text-primary font-semibold text-sm">Đăng nhập</Text>
                </View>
              </Pressable>
            )}

            <Text className="text-2xl font-extrabold text-foreground mb-1">{modeTitle[mode]}</Text>
            <Text className="text-sm text-muted-foreground mb-5">{modeSubtitle[mode]}</Text>

            {/* Lỗi / thành công */}
            {error ? (
              <View className="flex-row items-start bg-danger-soft rounded-2xl px-4 py-3 mb-4" accessibilityLiveRegion="polite">
                <Icon name="alert" size={18} color={colors.danger} style={{ marginRight: 8, marginTop: 1 }} />
                <Text className="text-danger text-sm font-medium flex-1">{error}</Text>
              </View>
            ) : null}
            {success ? (
              <View className="flex-row items-start bg-success-soft rounded-2xl px-4 py-3 mb-4" accessibilityLiveRegion="polite">
                <Icon name="checkCircle" size={18} color={colors.success} style={{ marginRight: 8, marginTop: 1 }} />
                <Text className="text-success text-sm font-medium flex-1">{success}</Text>
              </View>
            ) : null}

            {/* ── LOGIN ── */}
            {mode === "login" && (
              <View>
                <Input
                  label="Email hoặc số điện thoại"
                  icon="mail"
                  placeholder="example@email.com"
                  value={emailOrPhone}
                  onChangeText={setEmailOrPhone}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="username"
                  returnKeyType="next"
                />
                <Input
                  label="Mật khẩu"
                  icon="lock"
                  placeholder="Nhập mật khẩu"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoComplete="password"
                  returnKeyType="go"
                  onSubmitEditing={handleLogin}
                />
                <View className="self-end mb-5 -mt-1">
                  <TextLink label="Quên mật khẩu?" onPress={() => goTo("forgot")} />
                </View>
                <Button title={isLoading ? "Đang đăng nhập..." : "Đăng nhập"} onPress={handleLogin} loading={isLoading} />
              </View>
            )}

            {/* ── REGISTER ── */}
            {mode === "register" && (
              <View>
                <Input
                  label="Họ và tên *"
                  icon="profile"
                  placeholder="Nguyễn Văn A"
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                  autoComplete="name"
                />
                <Input
                  label="Email hoặc số điện thoại *"
                  icon="mail"
                  placeholder="example@email.com"
                  value={emailOrPhone}
                  onChangeText={setEmailOrPhone}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                <DatePickerField label="Ngày sinh" value={dateOfBirth} onChange={setDateOfBirth} />
                <View className="mb-4">
                  <Text className="text-sm font-semibold text-foreground mb-1.5">Giới tính</Text>
                  <SegmentedControl
                    options={GENDER_OPTIONS.map(({ value, label }) => ({ value, label }))}
                    value={gender}
                    onChange={setGender}
                  />
                </View>
                <Input
                  label="Mật khẩu *"
                  icon="lock"
                  placeholder="Tối thiểu 8 ký tự"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoComplete="new-password"
                  hint="Ít nhất 8 ký tự"
                />
                <Input
                  label="Xác nhận mật khẩu *"
                  icon="lock"
                  placeholder="Nhập lại mật khẩu"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  autoComplete="new-password"
                />
                <Button title={isLoading ? "Đang đăng ký..." : "Tạo tài khoản"} onPress={handleRegister} loading={isLoading} />
                <View className="flex-row justify-center items-center mt-5">
                  <Text className="text-muted-foreground text-sm">Đã có tài khoản? </Text>
                  <TextLink label="Đăng nhập" onPress={() => goTo("login")} />
                </View>
              </View>
            )}

            {/* ── VERIFY ── */}
            {mode === "verify" && (
              <View>
                <Text className="text-sm text-muted-foreground mb-5">
                  Nhập mã OTP đã gửi tới <Text className="font-semibold text-foreground">{emailOrPhone}</Text>
                </Text>
                <Input
                  label="Mã OTP"
                  icon="key-outline"
                  placeholder="Nhập mã 6 số"
                  value={code}
                  onChangeText={setCode}
                  keyboardType="number-pad"
                  maxLength={6}
                  autoComplete="one-time-code"
                />
                <Button title={isLoading ? "Đang xác thực..." : "Xác thực"} onPress={handleVerify} loading={isLoading} />
              </View>
            )}

            {/* ── FORGOT ── */}
            {mode === "forgot" && (
              <View>
                <Input
                  label="Email hoặc số điện thoại"
                  icon="mail"
                  placeholder="example@email.com"
                  value={emailOrPhone}
                  onChangeText={setEmailOrPhone}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                <Button title={isLoading ? "Đang gửi..." : "Gửi mã đặt lại"} onPress={handleForgot} loading={isLoading} />
              </View>
            )}

            {/* ── RESET ── */}
            {mode === "reset" && (
              <View>
                <Input
                  label="Mã đặt lại"
                  icon="key-outline"
                  placeholder="Nhập mã từ email/SMS"
                  value={code}
                  onChangeText={setCode}
                  keyboardType="number-pad"
                  autoComplete="one-time-code"
                />
                <Input
                  label="Mật khẩu mới"
                  icon="lock"
                  placeholder="Tối thiểu 8 ký tự"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry
                  autoComplete="new-password"
                />
                <Button title={isLoading ? "Đang đặt lại..." : "Đặt lại mật khẩu"} onPress={handleReset} loading={isLoading} />
              </View>
            )}
          </View>

          {/* Gợi ý môi trường dev */}
          {mode === "login" && (
            <View className="mt-4 flex-row items-start bg-primary-soft rounded-2xl px-4 py-3">
              <Icon name="info" size={16} color={colors.primary} style={{ marginRight: 8, marginTop: 1 }} />
              <View className="flex-1">
                <Text className="text-primary font-semibold text-xs">Chế độ phát triển</Text>
                <Text className="text-muted-foreground text-xs mt-0.5">
                  Khi chưa cấu hình email/SMS, mã OTP hiển thị ngay trên màn hình.
                </Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
