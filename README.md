# ZChat Mobile App

Ứng dụng di động của ZChat, xây dựng bằng Expo SDK 54 (React Native 0.81, New Architecture). Dùng chung backend NestJS với bản web.

## Chạy ứng dụng

### 1. Cài đặt dependencies

```bash
cd ChatRealTime-V2
npm install
```

### 2. Cấu hình môi trường

```bash
cp .env.example .env
```

| Biến | Ý nghĩa |
|------|---------|
| `EXPO_PUBLIC_API_URL` | Địa chỉ backend (không có `/api` ở cuối) |
| `EXPO_PUBLIC_SOCKET_URL` | Địa chỉ Socket.IO, thường trùng API |
| `EXPO_PUBLIC_WEB_URL` | Địa chỉ bản web, dùng cho liên kết chia sẻ và ảnh story của Hỏi ẩn danh |
| `EXPO_PUBLIC_API_TIMEOUT_MS` | Tùy chọn, mặc định 20000 |
| `EXPO_PUBLIC_TURN_URLS`, `..._USERNAME`, `..._CREDENTIAL` | Tùy chọn, TURN server cho cuộc gọi qua 4G/CGNAT |

Địa chỉ theo thiết bị (backend cổng 5000, web cổng 3000):

- **Android Emulator:** `http://10.0.2.2:<cổng>`
- **iOS Simulator:** `http://localhost:<cổng>`
- **Thiết bị thật:** IP LAN của máy tính, ví dụ `http://192.168.1.10:<cổng>`

### 3. Chạy

```bash
npm run android      # build và cài development build lên Android
npm run ios          # tương tự cho iOS
npm start            # chỉ chạy Metro
npm run start:go     # chạy bằng Expo Go
npm run start:lan    # hoặc start:tunnel
npm run android:usb  # thiết bị cắm USB
```

**Expo Go** chạy được phần lớn app nhưng **không gọi thoại/video được** (cần WebRTC native) và trên Android không nhận push từ xa. Muốn đủ tính năng phải dùng development build. Sau khi thêm native module hoặc đổi cấu hình native trong `app.json` (ví dụ `scheme`) cần build lại.

### 4. Build bằng EAS

```bash
npm install -g eas-cli
eas build -p android --profile development   # APK dev client
eas build -p android --profile preview       # APK release nội bộ
eas build -p android --profile production    # AAB
```

`.env` không được commit và `eas.json` không khai URL, nên hãy đặt các biến `EXPO_PUBLIC_*` trên EAS trước khi build. Android bản release chặn `http://` theo mặc định, vì vậy server cần `https://`.

### 5. Deep link và thông báo đẩy

App nhận link `zchat://<đường dẫn>`, ví dụ `zchat://friends` hoặc `zchat://conversation/<id>` (chỉ trên development build):

```bash
adb shell am start -W -a android.intent.action.VIEW -d "zchat://friends" com.zchat.mobile
```

Push trên Android cần cấu hình FCM cho project EAS và khai báo `android.googleServicesFile` trong `app.json`; hiện chưa có.

## Cấu trúc

Điều hướng dùng Expo Router: mỗi file trong `app/` là một màn (`app/(app)/(tabs)/` là các tab), phần giao diện và xử lý nằm trong `src/`. Thêm màn mới thì tạo file route trong `app/` và đặt lệnh chuyển màn dùng chung ở `src/navigation/routes.ts`.

## Tính năng

- **Tài khoản:** đăng ký/đăng nhập, xác thực OTP, quên mật khẩu, đổi username và mật khẩu
- **Bảng tin:** đăng bài kèm ảnh/video, cảm xúc, bình luận, lưu, chia sẻ, báo cáo, cập nhật realtime
- **Tin nhắn:** chat 1-1 và nhóm, ảnh/video/tệp, sticker, trả lời, chuyển tiếp, ghim, thu hồi, dịch, gợi ý trả lời, "Đã xem", đang soạn tin
- **Gọi thoại/video:** WebRTC, gọi nhóm tối đa 6 người, liên thông với web
- **Bạn bè:** lời mời, danh sách, tìm kiếm, chặn tin nhắn
- **Khám phá:** tìm người dùng và bài viết, hashtag
- **Thông báo:** trong app và push (Expo Notifications)
- **Trang cá nhân:** tiểu sử, đang nghe, liên kết, màu trang
- **Hỏi ẩn danh:** nhận và trả lời câu hỏi, chặn/báo cáo, chia sẻ ảnh lên story
- **Trợ lý AI:** trò chuyện, tóm tắt, dịch
- **Quản trị / Kiểm duyệt:** tab riêng theo vai trò `admin` và `moderator`

## Giao diện

- Chế độ Sáng / Tối / Theo hệ thống
- Font Be Vietnam Pro
- Màu nhấn tím `#7c3aed`; token màu ở `src/global.css`, bản giá trị JS ở `src/theme/palette.ts` (phải giữ đồng bộ)

Chi tiết kỹ thuật và các lỗi đã biết: [MOBILE_REVIEW.md](MOBILE_REVIEW.md).
