# Kế hoạch chuyển sang Expo Router

Nhánh: `feat/expo-router` (tách từ `3c34a0e`). Lập ngày 2026-12-20.

## Mục tiêu

- Nút Back và vuốt quay lại hoạt động đúng.
- Đổi tab không mất trạng thái màn hình.
- Hội thoại, bài viết, hồ sơ là route riêng, mở được từ thông báo và deep link `zchat://`.
- Nhận và giữ cuộc gọi ở mọi màn.

**Không làm trong đợt này:** đổi giao diện, mở link `/@username` của web (`UserProfileScreen` nhận `userId`, cần thêm cách tra theo username), và các lỗi không liên quan điều hướng trong `MOBILE_REVIEW.md` (ICE candidate, lỗi mạng làm đăng xuất, timeout upload).

## Cách làm

Tách code **trước**, đổi router **sau**. Ở giai đoạn 1 app vẫn chạy bằng `App.tsx`, nên mỗi bước đều thử được và lỗi (nếu có) chỉ nằm trong bước vừa làm. Giai đoạn 2 lúc đó chỉ còn là đổi lớp điều hướng.

## Tiến độ

| Bước | Nội dung | Trạng thái |
|------|----------|------------|
| 0.1 | Tạo nhánh, cài `expo-router`, `react-native-screens`, `expo-linking`, `react-native-gesture-handler` | ✅ |
| 0.2 | Commit mốc: thư viện và tài liệu | ✅ |
| 1.1 | Tách `SessionProvider` | ✅ |
| 1.2 | Đưa cuộc gọi lên `CallProvider` | ✅ |
| 1.3 | Tách danh sách và hội thoại | ✅ |
| 2.1 | Chuyển sang `app/` | ✅ |
| 2.2 | Route bài viết | ✅ |
| 2.2b | Màn bài viết dùng lại `PostCard` (`usePostActions`) | ✅ |
| 2.3 | Tải lại dữ liệu khi quay về màn | ✅ |
| 3.1 | Thông báo đẩy và deep link | ✅ |
| 4.1 | Kiểm tra cuối, cập nhật tài liệu | ✅ tài liệu xong, chờ thử trên máy |

---

## Giai đoạn 0 — Chuẩn bị

**0.2** Commit `package.json`, `package-lock.json`, `app.json` và các file `.md`.

Hiện trạng: `tsc --noEmit` sạch. `main` vẫn là `expo/AppEntry.js`, app chạy như cũ.

## Giai đoạn 1 — Tách code, vẫn dùng `App.tsx`

### 1.1 `SessionProvider`
- Tạo `src/providers/SessionProvider.tsx`: `user`, `isRestoring`, `login`, `logout`, `setUser`.
- Chuyển phần khôi phục phiên và đăng xuất từ `App.tsx` sang. Chờ `api.me()` xong mới tắt `isRestoring` (để giai đoạn 2 không đá deep link về màn đăng nhập).
- **Thử:** đăng nhập, tắt mở lại app, đăng xuất.

### 1.2 `CallProvider`
- Tạo `src/providers/CallProvider.tsx`: chứa `useWebRTCCall`, hai modal cuộc gọi đi/đến và `CallScreen` (lấy từ `MessagesScreen.tsx`, khoảng dòng 2209–2314). Tự giữ `conversationsRef` để tra tên và biết nhóm hay 1-1.
- `useWebRTCCall.ts`: bỏ `incomingCallBootstrap`, `activeConversationIdRef`, `onRequestOpenConversation`; thêm dọn dẹp khi unmount.
- Xoá listener `call:offer` và state `incomingCallBootstrap` trong `App.tsx`.
- **Thử (cần 2 tài khoản, dev build):** gọi đến khi đang ở Bảng tin, gọi đi, từ chối, cúp máy, đăng xuất giữa cuộc gọi.

### 1.3 Tách `MessagesScreen`
- `ConversationListScreen.tsx` (mới): danh sách, tìm kiếm, tạo chat/nhóm; tự tải lại khi socket báo thay đổi.
- `ConversationScreen.tsx` (đổi tên từ `MessagesScreen.tsx`): nhận `conversationId` và `onBack`.
- Phần dùng chung `resolveConvDisplayName` chuyển vào `screens/messages/helpers.ts`.
- `useConversationCompose.ts`: bỏ các props `initialDirect*`.
- Chỗ cần để ý:
  - Rời phòng socket khi màn hội thoại unmount (hiện chỉ rời khi đổi hội thoại).
  - Rời nhóm, giải tán, bị xoá khỏi nhóm → gọi `onBack()`.
  - Bỏ khoảng chừa thanh tab (`tabBarHeight`), dùng safe area.
  - Gắn `key={conversationId}` để không lẫn tin nhắn và bản nháp giữa hai hội thoại.
- **Thử:** gửi chữ, ảnh, tệp; nhắn từ tab Bạn bè; tạo nhóm, rời nhóm; bàn phím trên Android và iOS.

## Giai đoạn 2 — Đổi sang Expo Router

### 2.1 Chuyển sang `app/`

```
app/
├── _layout.tsx            # font, theme, SessionProvider, Stack.Protected
├── login.tsx
└── (app)/                 # các màn sau đăng nhập
    ├── _layout.tsx        # CallProvider, số chưa đọc, push, Stack
    ├── (tabs)/            # _layout, index (bảng tin), search, messages, friends, profile, admin, mod
    ├── conversation/[id].tsx, user/[id].tsx, post/[id].tsx
    └── notifications.tsx, settings.tsx, ask.tsx, ai-chat.tsx
```

- Mỗi route chỉ đọc params và gọi màn trong `src/screens/`.
- Thanh tab: dùng lại `AppNavigator` làm `tabBar`.
- `src/navigation/routes.ts`: `goBack`, `openConversation`, `openPost`, `openUserProfile`, `openDirectMessage`.
- Số chưa đọc: một provider dùng chung cho thanh tab và chuông.
- `package.json`: `main` → `expo-router/entry`. `app.json`: thêm `"scheme": "zchat"` (plugin đã có).
- Xoá `App.tsx`.
- Rời hoặc giải tán nhóm có thể gọi `onBack` hai lần (nút bấm và socket `conversation:members`). Với state thì vô hại, với `router.back` thì phải chặn để không lùi hai màn.
- **Cần build lại dev client** (có native module mới).
- **Thử:** đi qua mọi màn; Back Android và vuốt iOS; đổi tab rồi quay lại còn giữ vị trí cuộn; tài khoản `admin`/`moderator` thấy đúng tab.

### 2.2 Route bài viết
- `app/(app)/post/[id].tsx` dùng `PostCommentsScreen` (đã tạo ở 2.1).
- `FeedScreen.tsx`: bỏ `focusPostId`, `openCommentsPostId`, `onRouteConsumed`, state `commentsPostId`; thêm `onOpenPost`.
- **Thử:** mở bình luận từ Bảng tin, Khám phá, Hồ sơ, Thông báo rồi Back về đúng chỗ.

### 2.3 Tải lại khi quay về màn
Tab không còn bị huỷ nên dữ liệu có thể cũ. Dùng `useFocusEffect` cho:
- `ConversationListScreen` (số chưa đọc)
- `useFriendsData`
- `MyProfileScreen` (bài đăng, đã lưu; không hiện lại spinner)
- `ConversationScreen`: chỉ đánh dấu đã đọc khi màn đang được nhìn thấy

## Giai đoạn 3 — Thông báo đẩy và deep link

- Bấm thông báo mở đúng `/post/[id]`, `/conversation/[id]`, `/friends`, `/ask`.
- `lib/push.ts`: nhớ thông báo đã xử lý, để đăng nhập lại hay lưu hồ sơ không nhảy màn.
- **Thử:** bấm thông báo khi app đang mở, chạy nền, đã tắt; mở `zchat://conversation/<id>` khi đã và chưa đăng nhập.

## Giai đoạn 4 — Hoàn tất

- `tsc --noEmit` và `npx expo export --platform android` (xuất ra thư mục tạm).
- Cập nhật `README.md`, `MOBILE_REVIEW.md` (đang mô tả `App.tsx`).
- Chạy lại toàn bộ mục **Thử** trên thiết bị trước khi gộp vào `main`.

---

## Quy tắc làm việc

**Tránh lỗi**
- Mỗi lượt làm một bước. Xong thì `tsc --noEmit`, cập nhật bảng tiến độ; bạn thử rồi commit mốc.
- Không sửa kèm việc ngoài bước đang làm.
- Bước sau chỉ bắt đầu khi bước trước đã sạch lỗi. Hỏng thì quay về commit mốc gần nhất.
- `tsc` không bắt được lỗi lúc chạy; mục **Thử** phải chạy trên máy hoặc emulator.

**Tiết kiệm token**
- Chỉ đọc file và đoạn dòng mà bước đó cần.
- File lớn (`MessagesScreen.tsx`, hơn 3.100 dòng): cắt/chuyển khối bằng script, không chép lại nội dung.
- Script dài thì ghi ra file rồi chạy (dòng lệnh Windows có giới hạn độ dài).
- Chỉ chạy `expo export` ở cuối giai đoạn.

---

## Thử trên máy trước khi gộp vào `main`

Chạy `npm run android` (development build). Mục cuộc gọi và "đã xem" cần hai tài khoản.

- [ ] Đăng nhập, đăng xuất, mở lại app vẫn còn phiên
- [ ] Chuyển đủ các tab; nút Back của Android quay đúng màn trước
- [ ] Bảng tin và màn bài viết: thích, cảm xúc, lưu, chia sẻ, sửa, xóa, bình luận, video
- [ ] Danh sách hội thoại → hội thoại → quay lại; số chưa đọc đúng; gửi ảnh và tệp
- [ ] Đang xem hồ sơ phía trên hội thoại thì người kia chưa thấy "đã xem"
- [ ] Gọi và nhận cuộc gọi khi đang ở các màn khác nhau
- [ ] Bạn bè, Hồ sơ tải lại khi quay về, không nháy spinner
- [ ] `zchat://friends`, `zchat://conversation/abc`, `zchat://xyz`, khi đã và chưa đăng nhập
- [ ] Bấm thông báo đẩy (sau khi cấu hình FCM)
