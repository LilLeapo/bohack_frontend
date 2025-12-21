// API Response wrapper
export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

// Auth types
export interface SendVerificationCodeRequest {
  email: string;
}

export interface SendVerificationCodeResponse {
  expire_in: number;
  dev_code?: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  verification_code: string;
}

export interface RegisterResponse {
  uid: number;
  username: string;
  email: string;
}

export interface LoginRequest {
  username?: string;
  email?: string;
  password: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface ForgotPasswordSendCodeRequest {
  email: string;
}

export interface ForgotPasswordSendCodeResponse {
  expire_in: number;
}

export interface ForgotPasswordResetRequest {
  email: string;
  verification_code: string;
  new_password: string;
}

export interface ForgotPasswordResetResponse {
  message?: string;
}

// User types
export interface User {
  uid: number;
  username: string;
  email: string;
  avatarUrl: string | null;
  bio: string | null;
  phone: string | null;
  createdAt?: string;
  updatedAt?: string;
  role: 'contestant' | 'experiencer' | 'visitor' | 'admin';
}

export interface UpdateProfileRequest {
  name?: string;
  bio?: string;
  phone?: string;
  avatarUrl?: string;
}

// Registration types
export interface RegistrationRequest {
  // description: string;
  note: string;
  attachment_id?: number[];
}

export interface Registration {
  registrationId: number;
  userId: number;
  teamName: string;
  leader: boolean;
  note: string;
  status?: string;
}

// Project types
export interface ProjectRequest {
  title: string;
  description: string;
  repoUrl: string;
  demoUrl: string;
}

export interface Project {
  projectId: number;
  userId: number;
  title: string;
  description: string;
  repoUrl: string;
  demoUrl: string;
  createdAt: string;
  updatedAt: string;
}

// Upload types
export interface UploadImageResponse {
  url: string;
  size: number;
  mime: string;
  filename: string;
}

// Registration Form types (3-page form)
export interface RegistrationFormData {
  // Page 1: Basic Information
  nickname: string;
  fullName: string;
  gender: "male" | "female" | "other";
  birthDate: string;
  school: string;
  phone: string;
  wechat?: string;
  email: string;
  resumeUrl?: string;
  hearAbout: string;

  // Page 2: Skills
  technicalSkills: string;
  pastActivities?: Array<{
    name: string;
    description: string;
  }>;
  portfolioLinks?: string;

  // Page 3: Reflection Questions
  question1: {
    question: string;
    answer: string;
  };
  question2: {
    question: string;
    answer: string;
  };
  question3?: string;
}

// Serialized note structure for API
export interface RegistrationNote {
  basicInfo: {
    nickname: string;
    fullName: string;
    gender: string;
    birthDate: string;
    school: string;
    phone: string;
    email: string;
    resumeUrl?: string;
    hearAbout: string;
  };
  skills: {
    technicalSkills: string;
    pastActivities?: Array<{
      name: string;
      description: string;
    }>;
    portfolioLinks?: string;
  };
  reflections: {
    question1: {
      question: string;
      answer: string;
    };
    question2: {
      question: string;
      answer: string;
    };
    question3?: string;
  };
}

// Breaker API types
export interface BreakerConfig {
  game_enabled: boolean;
  max_sessions_per_user: number;
}

export interface BreakerSession {
  session_id: string;
  user_id?: number;
  current_score: number;
  current_bk_level: number;
  status: 'active' | 'finished' | 'banned';
  pending_redemption_level?: number;
  created_at: string;
  updated_at?: string;
}

export interface BreakerMessage {
  role: 'user' | 'assistant' | 'system_event';
  content: string;
  score_received?: number | null;
  created_at: string;
}

export interface RedemptionCode {
  code: string;
  amount: number;
  expires_at: string;
  is_used?: boolean;
  is_expired?: boolean;
  created_at?: string;
  used_at?: string;
}

export interface BreakerChatRequest {
  session_id: string;
  message: string;
}

export interface BreakerChatResponse {
  session_id: string;
  response: string;
  current_score: number;
  current_bk_level: number;
  score_received: number;
  redemption_code?: RedemptionCode | null;
  is_blocked: boolean;
  session_finished?: boolean;
}

export interface CreateSessionResponse {
  session_id: string;
  user_id: number;
  current_score: number;
  current_bk_level: number;
  status: string;
  created_at: string;
}

export interface SessionListResponse {
  sessions: BreakerSession[];
  page: number;
  size: number;
}

export interface SessionHistoryResponse {
  session_id: string;
  current_score: number;
  current_bk_level: number;
  status: string;
  messages: BreakerMessage[];
}

export interface CodesListResponse {
  codes: RedemptionCode[];
}