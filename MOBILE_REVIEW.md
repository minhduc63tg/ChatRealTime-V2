# ZChat Mobile — Review Kỹ Thuật

> Cập nhật: 2026-12-20, đối chiếu với mã nguồn (đọc code, `tsc` và `expo export`; chưa chạy trên thiết bị)
> Codebase: `ChatRealTime-V2/` — Expo + React Native
> Bản web: `ChatRealTime-Web/` · Backend: `social-media-backend/`

---

## 1. Stack Công Nghệ

| Nhóm | Công nghệ |
|------|-----------|
| Runtime | Expo SDK 54, React Native 0.81.5 (New Architecture), React 19.1 |
| Ngôn ngữ | TypeScript ~5.9 |
| Điều hướng | Expo Router 6 (định tuyến theo file trong `app/`) |
| Styling | NativeWind 5 (preview), Tailwind CSS v4; token tại `src/global.css` |
| Font, icon | Be Vietnam Pro; `@expo/vector-icons` qua `components/common/Icon.tsx` |
| Realtime | socket.io-client 4.8 |
| HTTP | XMLHttpRequest bọc trong `src/lib/api.ts`, tự refresh token khi 401 |
| Lưu trữ | AsyncStorage (token, lựa chọn theme) |
| Cuộc gọi | `react-native-webrtc`, `react-native-incall-manager` |
| Push | `expo-notifications` |
| Media | `expo-image-picker`, `expo-document-picker`, `expo-video`, `expo-sharing`, `expo-file-system` |

**Điều hướng:** `app/_layout.tsx` chia hai nhánh bằng `Stack.Protected`: `(app)` khi đã đăng nhập, `login` khi chưa. Trong `(app)` là một stack gồm nhóm tab `(tabs)` và các màn đè lên. Năm tab chính (Bảng tin, Khám phá, Tin nhắn, Bạn bè, Hồ sơ), thêm tab Quản trị hoặc Kiểm duyệt theo vai trò. Thanh tab là component riêng (`src/navigation/AppNavigator.tsx`). Các lệnh chuyển màn dùng chung nằm ở `src/navigation/routes.ts`.

**State:** `useState`/`useCallback` trong từng màn; phiên đăng nhập, số chưa đọc, cuộc gọi và theme dùng React Context.

---

## 2. Cấu Trúc Thư Mục

```
ChatRealTime-V2/
├── app/                    # Route: mỗi file là một đường dẫn, chỉ nối tham số vào màn
│   ├── _layout.tsx         # Font, theme, phiên đăng nhập, chặn route theo đăng nhập
│   ├── login.tsx           # /login
│   ├── +not-found.tsx      # Link không khớp
│   └── (app)/
│       ├── _layout.tsx     # Push, số chưa đọc, cuộc gọi, stack
│       ├── (tabs)/         # /, /search, /messages, /friends, /profile, /admin, /mod
│       ├── conversation/[id].tsx
│       ├── post/[id].tsx
│       ├── user/[id].tsx
│       └── notifications.tsx, settings.tsx, ask.tsx, ai-chat.tsx
├── app.json / eas.json     # Cấu hình Expo và build
└── src/
    ├── global.css          # Token màu sáng/tối
    ├── theme/              # ThemeProvider, palette, typography, profileThemes
    ├── lib/                # api, auth, socket, push, call-webrtc, native-call,
    │                       #   share-question, service-url, upload-limits
    ├── providers/          # SessionProvider, UnreadProvider, CallProvider
    ├── hooks/              # useWebRTCCall, useUnreadCounts
    ├── navigation/         # AppNavigator (thanh tab), routes
    ├── screens/            # Các màn hình; friends/, messages/, admin/, moderator/
    ├── components/         # auth, call, chat, common, feed, notifications, profile, search
    ├── types/              # auth, post, conversation, notification, ask
    └── utils/              # formatters
```

---

## 3. Tính Năng Theo Màn Hình

| Màn hình | Route | Nội dung |
|----------|-------|----------|
| `AuthScreen` + `AuthForm` | `/login` | Đăng nhập, đăng ký, OTP, quên/đặt lại mật khẩu |
| `FeedScreen` | `/` | Bài đăng realtime, đăng/sửa/xóa, cảm xúc, lưu, chia sẻ, báo cáo |
| `PostScreen` | `/post/[id]` | Một bài viết đầy đủ kèm bình luận |
| `SearchScreen` | `/search` | Tìm người dùng, lọc bài viết, hashtag |
| `ConversationListScreen` | `/messages` | Danh sách hội thoại, tìm kiếm, tạo chat/nhóm |
| `ConversationScreen` | `/conversation/[id]` | Chat 1-1 và nhóm, quản lý nhóm, sticker, ghim/tắt tiếng/xóa lịch sử, tìm tin, thư viện media, gọi thoại/video |
| `FriendsScreen` | `/friends` | Bạn bè, lời mời, tìm kiếm |
| `NotificationsScreen` | `/notifications` | Đọc, đọc tất cả, xóa, mở màn liên quan |
| `MyProfileScreen` | `/profile` | Hồ sơ của mình, bài đăng, bài đã lưu, lối vào Hỏi ẩn danh |
| `ProfileScreen` | `/settings` | Sửa hồ sơ, avatar, username, trang cá nhân, theme, quyền riêng tư, mật khẩu, tài khoản |
| `UserProfileScreen` | `/user/[id]` | Kết bạn, nhắn tin, báo cáo, tiểu sử/liên kết, ô gửi câu hỏi ẩn danh |
| `AskInboxScreen` | `/ask` | Câu hỏi Mới / Đã trả lời / Đã ẩn; trả lời, chặn, báo cáo, chia sẻ ảnh |
| `AIChatScreen` | `/ai-chat` | Trò chuyện AI, tóm tắt, dịch |
| `AdminScreen` | `/admin` | Tổng quan, báo cáo, người dùng, bài đăng |
| `ModeratorScreen` | `/mod` | Tổng quan, báo cáo, bài đăng, người dùng |

Thao tác trên thẻ bài viết của Bảng tin và màn bài viết dùng chung `components/feed/usePostActions.tsx`.

---

## 4. Luồng Chính

**Token:** request gắn Bearer → 401 thì gọi `/api/auth/refresh` (gộp các lần gọi đồng thời) → thử lại một lần → thất bại thì xóa token.

**Socket:** một instance dùng chung (`src/lib/socket.ts`), đọc token mới ở mỗi lần kết nối, tự refresh khi server từ chối `unauthorized`.

**Tải lại khi quay về:** tab không bị hủy khi chuyển màn, nên Bảng tin, Tin nhắn, Bạn bè và Hồ sơ tải lại ngầm bằng `useFocusEffect`.

**Đã đọc:** hội thoại chỉ đánh dấu đã đọc khi màn đang ở trên cùng và app đang mở (`screens/messages/hooks/useMarkReadWhenVisible.ts`).

**Cuộc gọi:** `CallProvider` nằm trên stack nên cuộc gọi không mất khi đổi màn. Signaling qua socket (`call:offer`, `call:answer`, `call:ice-candidate`, `call:join`, `call:end`, `call:reject`), media đi P2P; nhóm dùng full-mesh tối đa 6 người. STUN của Google có sẵn, TURN cấu hình qua env. Trên Expo Go tính năng gọi bị tắt.

**Push:** đăng ký Expo push token sau khi đăng nhập, hủy khi đăng xuất; bấm thông báo sẽ mở bài viết, hội thoại, bạn bè, hộp câu hỏi hoặc danh sách thông báo. Thông báo đã mở được nhớ lại để không mở lần nữa.

**Deep link:** `zchat://<đường dẫn>`, ví dụ `zchat://conversation/<id>`. Cần development build.

**Upload:** tệp được mã hóa base64 rồi gửi qua API. Giới hạn ở `src/lib/upload-limits.ts`, phải khớp backend.

---

## 5. Quyền Đã Khai Báo (`app.json`)

- **Android:** CAMERA, RECORD_AUDIO, INTERNET, ACCESS_NETWORK_STATE, MODIFY_AUDIO_SETTINGS, BLUETOOTH, BLUETOOTH_CONNECT, POST_NOTIFICATIONS
- **iOS:** NSCameraUsageDescription, NSMicrophoneUsageDescription

---

## 6. Lỗi Đã Biết (chưa sửa)

| Mức | Vấn đề | Vị trí |
|-----|--------|--------|
| Cao | ICE candidate đến khi đang đổ chuông bị bỏ vì chưa có peer connection | `lib/call-webrtc.ts` `addRemoteCandidate` |
| Cao | Lỗi mạng khi khôi phục phiên hoặc refresh làm mất đăng nhập; giao diện không biết khi token bị xóa | `providers/SessionProvider.tsx`, `lib/api.ts` |
| Cao | Socket nối lại không tải bù tin nhắn gửi trong lúc ngắt | `screens/ConversationScreen.tsx` |
| Cao | Chưa khai báo `google-services.json` nên push trên Android nhiều khả năng không hoạt động | `app.json` |
| Vừa | Upload video lớn dễ quá timeout 20 giây | `lib/api.ts` |
| Vừa | `acceptIncoming` không chặn bấm đúp | `hooks/useWebRTCCall.ts` |
| Vừa | Mọi bài đăng/bình luận mới làm tải lại cả bảng tin | `screens/FeedScreen.tsx` |
| Vừa | Token lưu không mã hóa (nên dùng `expo-secure-store`) | `lib/auth.ts` |
| Thấp | Bấm link khi chưa đăng nhập, đăng nhập xong không mở lại link đó | `app/_layout.tsx` |
| Thấp | iOS: bàn phím có thể che ô trả lời câu hỏi | `screens/AskInboxScreen.tsx` |
| Thấp | "Sao chép nội dung" mở bảng chia sẻ; còn chữ thiếu dấu ("Luu", "Cuoc tro chuyen") | `screens/ConversationScreen.tsx` |

---

## 7. Hướng Cải Thiện

- Tách tiếp `ConversationScreen.tsx` (gần 2.800 dòng) thành menu hội thoại, các modal và hook socket
- Thêm Error Boundary và chỉ báo mất mạng
- Xóa khối code cũ bị comment trong `request()` của `lib/api.ts`
- Theo dõi bản ổn định của NativeWind 5

---

# Lịch sử sửa lỗi

> Hai báo cáo dưới đây ghi lại tình trạng tại thời điểm 2026-06-01; một số chi tiết có thể đã thay đổi (tên file như `App.tsx`, `MessagesScreen.tsx` là của lúc đó).

## 11. Báo Cáo Kỹ Thuật — Sửa Bug & Đồng Bộ Tính Năng Nhắn Tin (2026-06-01)

> Mục tiêu đợt này: vá triệt để các lỗi nhắn tin (chat 1-1 + nhóm), lỗi UX/UI, và bổ sung để phần
> nhắn tin mobile **ngang bằng web**. Phương pháp: đối chiếu trực tiếp mã mobile với
> controller/socket backend NestJS thay vì tin tài liệu — nhiều endpoint/sự kiện mobile được clone
> không khớp backend nên tính năng 404/không chạy dù trước đó đánh dấu "✅".

### 11.1 Công nghệ đã áp dụng & cách áp dụng

| Công nghệ | Áp dụng cho tính năng | Cách áp dụng |
|-----------|----------------------|--------------|
| **Socket.IO client** (`socket.io-client` 4.8) | Typing indicator, read receipts, đồng bộ nhóm realtime | Đăng ký listener trong `useEffect` của `MessagesScreen`, cleanup bằng `socket.off`. Sự kiện chuẩn hóa theo đúng backend: `message:typing` (`{conversationId, fromUserId, isTyping}`), `message:seen`, `conversation:updated/members/nickname`. |
| **REST qua XHR** (`src/lib/api.ts`) | mark-read, role nhóm, pin/mute/clear, nickname, search | Thêm method mới, path đối chiếu 1-1 với `conversation.controller.ts` / `message.controller.ts`. Tự refresh JWT khi 401. |
| **JWT decode tại client** | Xác định `viewerReacted`, người gửi | `getCurrentUserId()` decode payload base64 của access token (đã có sẵn). |
| **Optimistic UI + reconcile** | Gửi text/sticker | Chèn tin `local-*` ngay, thay bằng tin server trả về; rollback khi lỗi (đã dùng cho text, mở rộng cho sticker). |
| **Debounce** (`setTimeout`) | Tìm kiếm tin trong hội thoại | `useEffect` debounce 350ms gọi `listMessages(convId, {q})`; hủy bằng cờ `cancelled`. |
| **Token-based sticker** | Sticker liên thông web↔mobile | Dùng đúng token `emoji:🔥`/`icon:heart` của web; gửi `{type:'sticker', text, sticker}`; render glyph (map `icon:*` → emoji gần nghĩa). |
| **`useMemo`/`useCallback`** | Read-receipt, nickname map, handlers | Tính `lastSeenOwnMessageId`, `memberNicknameMap` bằng `useMemo`; handler bọc `useCallback` đúng deps. |

### 11.2 Bug đã vá

| # | Lỗi (chat 1-1 & nhóm) | Nguyên nhân | Cách sửa |
|---|----------------------|-------------|----------|
| A1 | "Đang soạn tin..." không bao giờ hiện; typing không sang web | Mobile emit/nghe `typing:start`/`typing:stop` + field `userId`; backend chỉ có `message:typing`/`typing`/`stopTyping` + `fromUserId` | Đổi emit/nghe sang `message:typing`, đọc `fromUserId` |
| A2 | Typing kẹt vĩnh viễn khi mất sự kiện stop | Không có timeout | Tự `setPeerIsTyping(false)` sau 4s, reset mỗi sự kiện |
| A3 | Phân quyền phó nhóm / chuyển trưởng nhóm → 404 | Gọi `/members/:id/role` (không tồn tại) | Dùng `/deputy` (`setGroupDeputy`), `/leader` (`transferGroupLeader`); thêm UI chuyển trưởng nhóm |
| A4 | Unread không reset trên server, không ai thấy "đã xem" | Mobile chưa từng gọi mark-read | Thêm `markConversationRead`, gọi khi mở hội thoại + khi có tin mới |
| A5 | Forward picker hiện "Cuoc tro chuyen" cho chat 1-1 | Dùng `item.name` (null với direct) | Dùng `resolveConvDisplayName(item, userId)` |
| A6 | Thay đổi nhóm của người khác (đổi tên/role/thêm-xóa thành viên/biệt danh) không cập nhật realtime | Mobile không nghe `conversation:updated/members/nickname` | Thêm 3 listener → reload chi tiết + danh sách; tự đóng hội thoại khi mình bị kick |

### 11.3 Tính năng bổ sung (parity với web)

- **Read receipts ("Đã xem"):** map `readBy` trên message + `lastReadAt`/`lastReadMessageId` trên member; nghe `message:seen`; nhãn "Đã xem"/"Đã xem (n)" dưới tin cuối mình gửi đã được người khác đọc.
- **Tìm kiếm tin trong hội thoại:** nút kính lúp ở header → ô tìm, lọc server-side qua `listMessages?q=`.
- **Ghim / Tắt tiếng (1h/8h/vô hạn) / Xóa lịch sử:** thêm mục trong menu hội thoại (`/pin`, `/mute`, `DELETE .../messages`). Backend tự đẩy hội thoại đã ghim lên đầu danh sách.
- **Sticker:** panel lưới emoji, gửi/nhận liên thông web; render không bong bóng, glyph lớn 56px.
- **Biệt danh thành viên:** long-press thành viên → "Đặt biệt danh" (mọi thành viên đặt được); hiển thị biệt danh trong bong bóng tin & danh sách thành viên.

### 11.4 Tối ưu đã đạt được

- **Khớp hợp đồng API/sự kiện với backend:** loại bỏ toàn bộ call 404 trong luồng nhắn tin (role, typing) — tính năng chạy thật thay vì "✅ trên giấy".
- **Giảm tải mạng khi tìm kiếm:** debounce 350ms + hủy request cũ (cờ `cancelled`) tránh gọi API mỗi ký tự.
- **Realtime nhất quán mobile↔web↔mobile:** dùng đúng tên sự kiện chuẩn của backend nên 3 chiều (web–web, mobile–mobile, web–mobile) cùng nhận typing/seen/biến động nhóm.
- **Optimistic + dedup:** sticker/text hiển thị tức thì; chống trùng tin bằng `markMessageEventHandled` và kiểm tra `id` khi reconcile.
- **Tự phục hồi trạng thái nhóm:** khi bị kick khỏi nhóm đang mở, tự thoát hội thoại (tránh thao tác trên nhóm đã rời → lỗi).
- **Type-safe:** mở rộng `Conversation`/`Message` (readBy, lastRead*, nickname, isPinned/isMuted), `npx tsc --noEmit` pass, không dùng `any` ngoài ranh giới payload socket.

### 11.5 Sự kiện Socket đang dùng (sau khi chuẩn hóa)

**Lắng nghe (nhận từ server):** `message:new`, `message:updated`, `message:reaction`, `message:deleted`,
`message:typing` + `typing`/`stopTyping`, `message:seen`, `conversation:updated`, `conversation:members`,
`conversation:nickname`, các sự kiện call (`call:offer/answer/end/ended/reject/unavailable`).

**Phát đi (gửi lên server):** `join-conversation`/`leave-conversation`, `message:typing`,
`call:offer/answer/join/end/reject`, `call:room:acquire`.

### 11.6 Giới hạn còn lại (không blocking)

- Theme/background/auto-delete/khóa-ẩn hội thoại: backend có nhưng chưa làm UI mobile (ít giá trị trên mobile).
- "Tắt thông báo" và "Tắt tiếng" trong menu hơi trùng vai trò (đều ảnh hưởng `notificationsEnabled`) — giữ cả hai vì là 2 endpoint backend khác nhau.
- Cần kiểm thử realtime trên thiết bị thật/dev build với 2 tài khoản (logic & type đã verify; chưa chạy app thật).

---

## 12. Báo Cáo Kỹ Thuật — Sửa Bug Bảng Tin / Khám Phá / Hồ Sơ (2026-06-01)

> Rà soát 3 khu vực Bảng tin (Feed), Khám phá (Explore/Search), Hồ sơ (Profile) bằng cách đối chiếu mã
> mobile với backend NestJS. **Đợt này các endpoint REST đều khớp (không 404)** — bug nằm ở
> **realtime/logic/UX**. Đã verify: `post`/`comment` reaction backend không whitelist type (không lỗi);
> `user.controller` trả `lastActiveAt` nhưng `mapAuthUser` mobile bỏ field.

### 12.1 Bug đã vá

| # | Khu vực | Lỗi | Nguyên nhân | Cách sửa | File |
|---|---------|-----|-------------|----------|------|
| F1 | Bảng tin | Realtime feed chết (bài/bình luận mới của người khác không tự hiện) | Mobile nghe `post:new`/`comment:new`; backend phát `post:created/updated/deleted` + `comment:created` qua `emitSocialEvent` (broadcast toàn cục) | Đăng ký đúng tên sự kiện (vẫn debounce `loadFeed`) | `FeedScreen.tsx` |
| F2 | Bảng tin | Footer "cuộn xuống để tải lại" gây hiểu nhầm (không có `onEndReached`); biến `isLoadingMore` chết | Code stub chưa hoàn thiện | Bỏ text sai → "Kéo xuống để làm mới"; xóa `isLoadingMore` | `FeedScreen.tsx` |
| F3 | Bảng tin | Đăng bài lỗi → cảnh báo "unhandled promise rejection" | `handlePost` rethrow để giữ modal mở nhưng `PostComposer.handleSubmit` không catch | Bọc `onPost` trong try/catch (nuốt lỗi đã Alert), chỉ đóng modal khi thành công | `PostComposer.tsx` |
| E1 | Khám phá | Nút Thích/Chia sẻ/Lưu/Menu ở "Thịnh hành" là nút chết; trạng thái "Đã thích" sai | `PostCard` dùng `currentUserId={0}` + handlers rỗng `() => {}` | Truyền `user` thật; wire `handleLike`/`handleReact`/`handleSave` (tái dùng pattern Feed), Bình luận/Chia sẻ → mở bài, Menu → báo cáo | `SearchScreen.tsx`, `App.tsx` |
| P1 | Hồ sơ | Số "Đã lưu" luôn 0 cho tới khi mở tab "Đã lưu" | `savedPosts` chỉ load khi `activeTab==='saved'` | Load `listSavedPosts` ngay khi mount (tab vẫn refresh khi mở) | `MyProfileScreen.tsx` |
| P2 | Hồ sơ | Thiếu chỉ báo trực tuyến trên hồ sơ người khác | `mapAuthUser` bỏ `lastActiveAt` | Thêm `lastActiveAt` vào `AuthUser` + map trong `api.ts`; chấm xanh + "Đang hoạt động" khi `< 5 phút` | `UserProfileScreen.tsx`, `types/auth.ts`, `api.ts` |

### 12.2 Công nghệ & cách áp dụng
- **Socket.IO realtime feed:** dùng đúng tên sự kiện backend (`post:created/updated/deleted`, `comment:created`) + debounce 450ms gọi `loadFeed` để gộp nhiều cập nhật.
- **Tái dùng pattern reaction/save của Feed cho Explore:** `reactPost`/`unreactPost`/`savePost`/`unsavePost`, cập nhật state tại chỗ (`replacePost` đồng bộ cả `trendingPosts` lẫn kết quả tìm kiếm).
- **Tính trạng thái online client-side:** so `lastActiveAt` với `Date.now()` ngưỡng 5 phút (giống profile web), ẩn khi không có dữ liệu (tôn trọng quyền riêng tư "hiển thị lần cuối hoạt động").

### 12.3 Tối ưu đã đạt được
- Bảng tin **tự cập nhật realtime** thật (trước đây hoàn toàn không chạy) — không phải kéo refresh thủ công.
- Khám phá **tương tác đầy đủ** (thích/emoji/lưu/báo cáo) thay vì nút chết gây nhầm lẫn.
- Loại bỏ cảnh báo unhandled rejection và UI gây hiểu nhầm; số liệu hồ sơ chính xác ngay khi mở.
- `npx tsc --noEmit` pass; không dùng `any` ngoài ranh giới payload.

### 12.4 Giới hạn còn lại (không phải bug, không sửa)
- Tìm **bài viết** ở Khám phá lọc client-side trên `listFeed` (backend chưa có endpoint search post).
- "Ẩn bài viết" chỉ lưu cục bộ (backend không có hide cho user) → mất sau khi tải lại.
- Bài viết trong hồ sơ (mình & người khác) hiển thị dạng dòng tóm tắt, không phải `PostCard` đầy đủ (chạm để mở chi tiết) — chủ ý giữ gọn.
- Cần kiểm thử realtime feed trên thiết bị thật/dev build với 2 tài khoản (logic & type đã verify).
