import React, { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useAppTheme } from "../../theme";
import { BottomSheet } from "./BottomSheet";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { Text } from "./Text";

const ITEM_HEIGHT = 48;
const VISIBLE_ITEMS = 5; // items shown at once (middle one = selected)
const PADDING_ITEMS = Math.floor(VISIBLE_ITEMS / 2); // 2 items padding top/bottom

const MONTHS = [
  "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4",
  "Tháng 5", "Tháng 6", "Tháng 7", "Tháng 8",
  "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12",
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 1920 + 1 }, (_, i) => String(1920 + i)).reverse();
const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0"));

interface WheelColumnProps {
  items: string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  resetKey: number;
}

function WheelColumn({ items, selectedIndex, onSelect, resetKey }: WheelColumnProps) {
  const { colors } = useAppTheme();
  const ref = useRef<ScrollView>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      ref.current?.scrollTo({
        y: selectedIndex * ITEM_HEIGHT,
        animated: false,
      });
    }, 50);
    return () => clearTimeout(timer);
  }, [resetKey, selectedIndex]);

  const handleScrollEnd = useCallback(
    (e: any) => {
      const raw = e.nativeEvent.contentOffset.y / ITEM_HEIGHT;
      const idx = Math.round(raw);
      const clamped = Math.max(0, Math.min(idx, items.length - 1));
      onSelect(clamped);
    },
    [items.length, onSelect],
  );

  return (
    <View style={{ flex: 1, height: ITEM_HEIGHT * VISIBLE_ITEMS, overflow: "hidden" }}>
      {/* Highlight band */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: ITEM_HEIGHT * PADDING_ITEMS,
          height: ITEM_HEIGHT,
          left: 6,
          right: 6,
          borderTopWidth: 1.5,
          borderBottomWidth: 1.5,
          borderColor: colors.primary,
          borderRadius: 4,
          zIndex: 1,
        }}
      />
      <ScrollView
        ref={ref}
        nestedScrollEnabled
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        onMomentumScrollEnd={handleScrollEnd}
        contentContainerStyle={{ paddingVertical: ITEM_HEIGHT * PADDING_ITEMS }}
      >
        {items.map((item, i) => (
          <View
            key={i}
            style={{ height: ITEM_HEIGHT, justifyContent: "center", alignItems: "center" }}
          >
            <Text
              style={{
                fontSize: 15,
                color: i === selectedIndex ? colors.foreground : colors.mutedForeground,
                fontWeight: i === selectedIndex ? "700" : "400",
              }}
            >
              {item}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

interface DatePickerFieldProps {
  value: string;
  onChange: (date: string) => void;
  label?: string;
  placeholder?: string;
  error?: string;
}

function parseValue(value: string) {
  if (value && value.length === 10) {
    const [dd, mm, yyyy] = value.split("/");
    const dayIdx = DAYS.indexOf(dd ?? "01");
    const monthIdx = parseInt(mm ?? "1", 10) - 1;
    const yearIdx = YEARS.indexOf(yyyy ?? String(CURRENT_YEAR - 20));
    return {
      dayIdx: dayIdx >= 0 ? dayIdx : 0,
      monthIdx: monthIdx >= 0 && monthIdx < 12 ? monthIdx : 0,
      yearIdx: yearIdx >= 0 ? yearIdx : YEARS.indexOf(String(CURRENT_YEAR - 20)),
    };
  }
  const defaultYear = CURRENT_YEAR - 20;
  return {
    dayIdx: 0,
    monthIdx: 0,
    yearIdx: YEARS.indexOf(String(defaultYear)) >= 0
      ? YEARS.indexOf(String(defaultYear))
      : 0,
  };
}

export function DatePickerField({
  value,
  onChange,
  label,
  placeholder = "Chọn ngày sinh",
  error,
}: DatePickerFieldProps) {
  const [visible, setVisible] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const initial = parseValue(value);
  const [tempDayIdx, setTempDayIdx] = useState(initial.dayIdx);
  const [tempMonthIdx, setTempMonthIdx] = useState(initial.monthIdx);
  const [tempYearIdx, setTempYearIdx] = useState(initial.yearIdx);

  const open = useCallback(() => {
    const cur = parseValue(value);
    setTempDayIdx(cur.dayIdx);
    setTempMonthIdx(cur.monthIdx);
    setTempYearIdx(cur.yearIdx);
    setResetKey((k) => k + 1);
    setVisible(true);
  }, [value]);

  const confirm = useCallback(() => {
    const dd = DAYS[tempDayIdx] ?? "01";
    const mm = String(tempMonthIdx + 1).padStart(2, "0");
    const yyyy = YEARS[tempYearIdx] ?? String(CURRENT_YEAR - 20);
    onChange(`${dd}/${mm}/${yyyy}`);
    setVisible(false);
  }, [tempDayIdx, tempMonthIdx, tempYearIdx, onChange]);

  const { colors } = useAppTheme();
  const displayValue = value || "";

  return (
    <View className="mb-4">
      {label ? <Text className="text-sm font-semibold text-foreground mb-1.5">{label}</Text> : null}

      <Pressable onPress={open} accessibilityRole="button" accessibilityLabel={label || placeholder}>
        <View
          className={`flex-row items-center rounded-2xl border-[1.5px] px-4 ${error ? "border-danger bg-danger-soft" : "border-transparent bg-surface-secondary"}`}
          style={{ height: 52 }}
        >
          <Icon name="calendar" size={20} color={error ? colors.danger : colors.mutedForeground} style={{ marginRight: 10 }} />
          <Text className={`flex-1 text-[15px] ${displayValue ? "text-foreground" : "text-muted-foreground"}`}>
            {displayValue || placeholder}
          </Text>
          <Icon name="down" size={18} color={colors.mutedForeground} />
        </View>
      </Pressable>

      {error ? (
        <View className="flex-row items-center mt-1.5">
          <Icon name="alert" size={14} color={colors.danger} style={{ marginRight: 4 }} />
          <Text className="text-danger text-xs font-medium flex-1">{error}</Text>
        </View>
      ) : null}

      <BottomSheet visible={visible} onClose={() => setVisible(false)} title="Chọn ngày sinh">
        <View className="px-4 pb-2">
          <View className="flex-row mb-1">
            {["Ngày", "Tháng", "Năm"].map((h) => (
              <Text key={h} className="flex-1 text-center text-xs font-semibold text-muted-foreground">
                {h}
              </Text>
            ))}
          </View>

          <View className="flex-row bg-surface-secondary rounded-2xl overflow-hidden mb-5">
            <WheelColumn items={DAYS} selectedIndex={tempDayIdx} onSelect={setTempDayIdx} resetKey={resetKey} />
            <View className="bg-border" style={{ width: 1 }} />
            <WheelColumn items={MONTHS} selectedIndex={tempMonthIdx} onSelect={setTempMonthIdx} resetKey={resetKey} />
            <View className="bg-border" style={{ width: 1 }} />
            <WheelColumn items={YEARS} selectedIndex={tempYearIdx} onSelect={setTempYearIdx} resetKey={resetKey} />
          </View>

          <View className="flex-row" style={{ gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Button title="Hủy" variant="secondary" onPress={() => setVisible(false)} />
            </View>
            <View style={{ flex: 2 }}>
              <Button title="Xác nhận" onPress={confirm} />
            </View>
          </View>
        </View>
      </BottomSheet>
    </View>
  );
}
