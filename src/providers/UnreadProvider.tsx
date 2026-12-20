import React, { createContext, useContext } from "react";
import { usePathname } from "expo-router";
import { useUnreadCounts, type UnreadCounts } from "../hooks/useUnreadCounts";

const UnreadContext = createContext<UnreadCounts>({ messages: 0, notifications: 0 });

/** Số chưa đọc dùng chung cho thanh tab và chuông; tải lại mỗi khi đổi màn. */
export function UnreadProvider({ children }: { children: React.ReactNode }) {
  const counts = useUnreadCounts(true, usePathname());
  return <UnreadContext.Provider value={counts}>{children}</UnreadContext.Provider>;
}

export const useUnread = () => useContext(UnreadContext);
