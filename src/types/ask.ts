/** Hỏi ẩn danh + link-in-bio (G1). Khớp backend module/ask và module/user/profile-extras.ts. */
export type ProfileLink = { title: string; url: string };

export type ProfileExtras = {
  bio: string | null;
  nowPlaying: string | null;
  profileTheme: string;
  profileLinks: ProfileLink[];
  /** Đang nhận câu hỏi ẩn danh (đã bật + đủ 18 tuổi). */
  acceptsQuestions: boolean;
};

export type UserSettings = {
  privacyLastSeen: boolean;
  privacyProfilePhoto: boolean;
  allowFriendRequests: boolean;
  allowSearchIndexing?: boolean;
  allowAnonymousQuestions: boolean;
  anonymousQuestionsEligibility: "ok" | "missing_dob" | "under_age";
  bio: string | null;
  nowPlaying: string | null;
  profileTheme: string;
  profileLinks: ProfileLink[];
};

export type QuestionStatus = "pending" | "answered" | "hidden";

/** Câu hỏi trong hộp thư; không bao giờ có thông tin người gửi. */
export type InboxQuestion = {
  id: string;
  text: string;
  status: QuestionStatus;
  answer: string | null;
  answeredAt: string | null;
  createdAt: string;
  filtered: boolean;
  filterReason: string | null;
  canRestore: boolean;
};

export type AskInboxPage = {
  questions: InboxQuestion[];
  counts: Record<QuestionStatus, number>;
  page: number;
  total: number;
  totalPages: number;
};
