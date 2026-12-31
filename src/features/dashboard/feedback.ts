// Góp ý của khách: POST /feedback, GET /feedback/mine; quản trị: /admin/feedback

export type FeedbackType = "IDEA" | "BUG" | "OTHER";
export type FeedbackStatus = "RECEIVED" | "REVIEWING" | "RESPONDED";

export interface FeedbackItem {
  id: string;
  category: FeedbackType;
  content: string;
  imageUrl?: string | null;
  status: FeedbackStatus;
  adminReply?: string | null;
  createdAt: string;
}

export const FEEDBACK_TYPE: Record<FeedbackType, string> = { IDEA: "Ý tưởng", BUG: "Báo lỗi", OTHER: "Khác" };
export const FEEDBACK_STATUS: Record<FeedbackStatus, { label: string; color: string }> = {
  RECEIVED: { label: "Đã nhận", color: "default" },
  REVIEWING: { label: "Đang xem", color: "gold" },
  RESPONDED: { label: "Đã phản hồi", color: "green" },
};
