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
  // 钱包与团队相关字段
  bkBalance?: number;       // 用户BK余额
  teamId?: number;          // 所属团队ID
  team_id?: number;         // 后端可能使用的snake_case格式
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