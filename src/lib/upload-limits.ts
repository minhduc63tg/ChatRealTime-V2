/**
 * Giới hạn kích thước tệp tải lên (MB). Phải khớp backend `UPLOAD_LIMITS`
 * (social-media-backend/src/common/storage/upload-policy.ts) và giới hạn Cloudinary gói miễn phí
 * (ảnh/tệp thường 10MB, video 100MB).
 */
export const UPLOAD_LIMIT_MB = {
  avatar: 5,
  groupAvatar: 5,
  commentImage: 8,
  image: 10,
  file: 10,
  video: 15,
} as const;

export const megabytes = (mb: number) => mb * 1024 * 1024;

/** Ước lượng số byte thật từ chuỗi base64. */
export const base64ByteSize = (base64: string) => Math.floor((String(base64 || "").length * 3) / 4);
