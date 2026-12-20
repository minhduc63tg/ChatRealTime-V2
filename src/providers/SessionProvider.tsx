import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, authStore, disconnectSocket } from "../lib";
import { unregisterPush } from "../lib/push";
import type { AuthUser } from "../types";

type SessionValue = {
  user: AuthUser | null;
  /** Đang đọc token đã lưu và hỏi server người dùng hiện tại. */
  isRestoring: boolean;
  setUser: (user: AuthUser) => void;
  login: (user: AuthUser) => void;
  logout: () => Promise<void>;
};

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
    void (async () => {
      await authStore.hydrate();
      if (authStore.getTokens()?.accessToken) {
        // Chờ xong mới tắt isRestoring, để không nháy màn đăng nhập trước khi vào app.
        try {
          setUser(await api.me());
        } catch {
          await authStore.clear();
          disconnectSocket();
        }
      }
      setIsRestoring(false);
    })();
  }, []);

  const login = useCallback((loggedInUser: AuthUser) => {
    // Bỏ socket của phiên cũ; lần getSocket sau sẽ kết nối bằng token mới.
    disconnectSocket();
    setUser(loggedInUser);
  }, []);

  const logout = useCallback(async () => {
    // Hủy push token trước khi xóa phiên (cần access token).
    await unregisterPush();
    try {
      await api.logout();
    } catch {
      /* ignore */
    }
    await authStore.clear();
    disconnectSocket();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isRestoring, setUser, login, logout }),
    [user, isRestoring, login, logout],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession phải nằm trong SessionProvider");
  return value;
}
