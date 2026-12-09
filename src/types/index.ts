export type Role = "student" | "tutor" | "admin";

export type Plan = "free" | "pro";

export interface User {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: Role;
  phone?: string;
  bio?: string;
  plan: Plan;
  createdAt: string;
}

export type TuitionApprovalStatus = "pending" | "approved" | "rejected";

export type TuitionMode = "Online" | "Offline";

export interface Tuition {
  _id: string;
  title: string;
  subject: string;
  classLevel: string;
  mode: TuitionMode;
  location?: string;
  monthlyFee: number;
  daysPerWeek?: number;
  bannerImage?: string;
  description?: string;
  tutorName: string;
  tutorEmail: string;
  approvalStatus: TuitionApprovalStatus;
  isActive: boolean;
  createdAt: string;
}

export interface PublicTuitionTutor {
  name?: string;
  image?: string | null;
  bio?: string | null;
}

export interface PublicTuitionDetails {
  _id: string;
  title: string;
  subject: string;
  classLevel: string;
  mode: TuitionMode;
  location?: string;
  monthlyFee: number;
  daysPerWeek?: number;
  bannerImage?: string;
  description?: string;
  tutorName: string;
  approvalStatus: TuitionApprovalStatus;
  isActive: boolean;
  createdAt: string;
  tutor?: PublicTuitionTutor;
}

export type ApplicationStatus = "pending" | "accepted" | "rejected";

export interface Application {
  _id: string;
  tuitionId: string;
  tuitionTitle: string;
  subject: string;
  monthlyFee: number;
  tutorEmail: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  preferredSchedule: string;
  studentNote: string;
  status: ApplicationStatus;
  appliedAt: string;
}

export interface Payment {
  _id: string;
  userEmail: string;
  userName: string;
  userRole: Role;
  planName: string;
  amount: number;
  currency: string;
  transactionId: string;
  stripeSessionId: string;
  paymentStatus: string;
  paidAt: string;
}

export interface PlatformStats {
  totalTutors: number;
  totalStudents: number;
  activeTuitions: number;
  totalTuitions: number;
  acceptedApplications: number;
}

export interface PaginationMeta {
  currentPage: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface BookmarkedTuition {
  _id: string;
  title: string;
  subject: string;
  classLevel: string;
  mode: TuitionMode;
  location?: string;
  monthlyFee: number;
  daysPerWeek?: number;
  bannerImage?: string;
  description?: string;
  tutorName: string;
  approvalStatus: TuitionApprovalStatus;
  isActive: boolean;
  createdAt: string;
}

export interface BookmarkListData {
  bookmarks: BookmarkedTuition[];
  bookmarkCount: number;
  plan: Plan;
  limit: number | null;
}

export interface BookmarkMutationData {
  tuitionId: string;
  bookmarked: boolean;
  removed?: boolean;
  bookmarkCount: number;
  plan: Plan;
  limit: number | null;
}
