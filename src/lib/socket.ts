import { io, Socket } from "socket.io-client";
import { normalizeServiceUrl } from "./service-url";
import { authStore } from "./auth";
import { refreshAccessToken } from "./api";

type SocketCallback = (...args: unknown[]) => void;

let socketInstance: Socket | null = null;
let authRetryInFlight = false;

/**
 * Trả về socket dùng chung cho cả app. Chỉ tạo mới sau disconnectSocket() (đăng xuất/đăng nhập lại),
 * để các listener đã đăng ký không bị mất khi socket đang reconnect.
 * Token được đọc lại từ authStore ở mỗi lần (re)connect nên luôn dùng access token mới nhất.
 */
export const getSocket = (
  token?: string,
  onConnect?: SocketCallback,
  onDisconnect?: SocketCallback,
): Socket => {
  if (!socketInstance) {
    const SOCKET_URL = normalizeServiceUrl(
      process.env.EXPO_PUBLIC_SOCKET_URL,
      "http://10.0.2.2:5000",
    );

    const socket = io(SOCKET_URL, {
      transports: ["websocket"],
      auth: (cb) => cb({ token: authStore.getTokens()?.accessToken || token || "" }),
    });

    // Server từ chối ở middleware (token hết hạn) → socket.io không tự reconnect.
    // Thử refresh token một lần rồi kết nối lại.
    socket.on("connect_error", async (error: Error) => {
      if (socket.active || authRetryInFlight) return;
      if (error?.message !== "unauthorized") return;
      authRetryInFlight = true;
      try {
        const nextToken = await refreshAccessToken();
        if (nextToken && socketInstance === socket) socket.connect();
      } finally {
        authRetryInFlight = false;
      }
    });

    socketInstance = socket;
  }

  if (onConnect) socketInstance.on("connect", onConnect);
  if (onDisconnect) socketInstance.on("disconnect", onDisconnect);

  return socketInstance;
};

export const disconnectSocket = () => {
  if (socketInstance) {
    socketInstance.removeAllListeners();
    socketInstance.disconnect();
    socketInstance = null;
  }
};
