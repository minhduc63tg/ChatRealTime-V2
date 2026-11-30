import React from "react";
import { View } from "react-native";
import { SegmentedControl } from "../../../components/common/SegmentedControl";
import type { FriendTab } from "../types";

interface FriendsTabsProps {
  activeTab: FriendTab;
  friendCount: number;
  pendingCount: number;
  onChangeTab: (tab: FriendTab) => void;
}

/** Tab Bạn bè / Lời mời / Tìm bạn; badge đỏ cho số lời mời đang chờ. */
export function FriendsTabs({ activeTab, friendCount, pendingCount, onChangeTab }: FriendsTabsProps) {
  return (
    <View className="bg-surface px-4 pt-1 pb-3 border-b border-border">
      <SegmentedControl<FriendTab>
        options={[
          { value: "friends", label: friendCount ? `Bạn bè · ${friendCount}` : "Bạn bè", icon: "friends" },
          { value: "pending", label: "Lời mời", icon: "userAdd", badge: pendingCount },
          { value: "search", label: "Tìm bạn", icon: "search" },
        ]}
        value={activeTab}
        onChange={onChangeTab}
      />
    </View>
  );
}
