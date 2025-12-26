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
  bk_balance?: number; // Added for wallet balance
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
  team_id?: number | null;
  title: string;
  description: string;
  repoUrl: string;
  repo_url?: string;
  demoUrl: string;
  is_excellent: boolean;
  progress_factor: number;
  last_progress_update: string | null;
  base_valuation: number;
  total_invested: number;
  total_shares: number;
  available_shares: number;
  last_trade_price: number | null;
  createdAt: string;
  updatedAt: string;
}

// Ranking types
export type RankScope = "USER" | "TEAM";

export interface RankingItem {
  rank: number;
  display_name: string;
  avatar: string;
  balance: number;
  owner_id: number;
  role?: 'contestant' | 'experiencer' | 'visitor' | 'admin';
}

export interface CurrentUserRank {
  rank: number;
  display_name: string;
  avatar: string;
  balance: number;
  owner_id: number;
  role?: 'contestant' | 'experiencer' | 'visitor' | 'admin';
}

export interface RankingResponseData {
  rank_scope: RankScope;
  list: RankingItem[];
  current_user_rank: CurrentUserRank | null;
}

// Investment types
export interface InvestmentPanelItem {
  project_id: number;
  project_title: string;
  team_id: number;
  team_name: string;
  avatar: string;
  progress_factor: number;
  progress_percent: number;
  base_valuation: number;
  total_invested: number;
  current_valuation: number;
  stock_price: number;
  last_trade_price: number | null;
  last_progress_update: string | null;
  updated_at: string;
  repo_url?: string;
}

export interface ProjectInvestmentDetail extends Project {
  progress_percent: number;
  stock_price: number;
  current_valuation: number;
  team?: {
    team_id: number;
    team_name: string;
    leader_name: string;
    leader_avatar: string;
    total_bk_balance: number;
  } | null;
  progress_logs: Array<{
    old_value: number | null;
    new_value: number;
    actor_name: string;
    actor_type: string;
    note: string | null;
    created_at: string;
  }>;
}

export interface MarketStats {
  total_projects: number;
  total_invested: number;
  total_valuation: number;
  avg_progress: number;
  top_project: {
    project_id: number;
    title: string;
    valuation: number;
  } | null;
}

// Stock types
export interface PlaceOrderRequest {
  side: "BUY" | "SELL";
  price: number;
  quantity: number;
}

export interface BuyStockResponse {
  order_id: number;
  trade_id: number;
  quantity: number;
  cost: number;
  avg_price: number;
  current_price: number;
}

export interface SellStockResponse {
  order_id: number;
  trade_id: number;
  quantity: number;
  gross_value: number;
  fee: number;
  net_income: number;
  avg_price: number;
  current_price: number;
}

export interface BuyStockPreviewRequest {
  project_id: number;
  quantity: number;
}

export interface BuyStockPreviewResponse {
  project_id: number;
  side: "BUY";
  quantity: number;
  shares_before: number;
  shares_after: number;
  trade_price: number;
  price_after: number;
  cost: number;
  avg_price: number;
  can_afford: boolean;
  user_balance: number;
  pricing_params: {
    base_price: number;
    progress_coefficient: number;
    slope_k: number;
  };
}

export interface SellStockPreviewRequest {
  project_id: number;
  quantity: number;
}

export interface SellStockPreviewResponse {
  project_id: number;
  side: "SELL";
  quantity: number;
  gross_value: number;  // 预估总市值
  fee: number;          // 手续费 (10%)
  net_income: number;   // 净收入 (总市值 - 手续费)
  avg_price: number;    // 平均成交价
  trade_price: number;  // 成交瞬间价
  price_after: number;  // 卖出后的当前价
}

export interface StockOrder {
  order_id: number;
  project_id: number;
  side: "BUY" | "SELL";
  price: number;
  quantity: number;
  filled_quantity: number;
  status: "PENDING" | "PARTIAL" | "FILLED" | "CANCELLED";
  created_at: string;
}

export interface StockHolding {
  project_id: number;
  project_title: string;
  quantity: number;
  avg_cost: number;
  current_price: number;
  market_value: number;
  repo_url?: string;
}

export interface OrderBook {
  project_id: number;
  last_price: number | null;
  bids: Array<{ price: number; quantity: number }>;
  asks: Array<{ price: number; quantity: number }>;
}


export interface StockTrade {
  trade_id: number;
  price: number;
  quantity: number;
  created_at: string;
}

export interface PricingParams {
  base_price: number;
  progress_coefficient: number;
  slope_k: number;
}

export interface PublicStockPrice {
  project_id: number;
  project_title: string;
  team_id: number;
  team_name: string;
  current_price: number;
  last_trade_price: number | null;
  total_shares_sold: number;
  progress_factor: number;
  progress_percent: number;
  pricing_params: PricingParams;
  last_updated: string;
  repo_url?: string;
}

export interface PriceTrendTimeRange {
  start: string;
  end: string;
}

export interface PriceTrendDataPoint {
  timestamp: string;
  price: number;
  quantity: number;
  trade_count: number;
  trade_ids: number[];
}

export interface PriceTrendStatistics {
  avg_price: number;
  price_volatility: number;
}

export interface PriceTrendResponse {
  project_id: number;
  time_range: PriceTrendTimeRange;
  data_points: PriceTrendDataPoint[];
  current_price: number;
  first_price: number;
  last_price: number;
  min_price: number;
  max_price: number;
  price_change: number;
  price_change_percent: number;
  total_trades: number;
  statistics: PriceTrendStatistics;
}

// Progress update types
export interface ProgressUpdateRequest {
  progress_factor: number;
}

export interface ProgressOverrideRequest {
  progress_factor: number;
  note: string;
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

// Round information (v2.0)
export interface RoundInfo {
  round_id: number;
  round_number: number;
  initial_pool: number;
  remaining_pool: number;
  multiplier: number;
  status: 'active' | 'finished';
}

export interface RoundInfoResponse {
  round_id: number;
  round_number: number;
  initial_pool: number;
  remaining_pool: number;
  multiplier: number;
  status: 'active' | 'finished';
}

export interface BreakerSession {
  session_id: string;
  user_id?: number;
  current_score: number;
  current_bk_level: number;
  next_threshold?: number | null; // v4.0: Next score threshold, null if at max level
  status: 'active' | 'finished' | 'banned';
  pending_redemption_level?: number;
  created_at: string;
  updated_at?: string;
  // v2.0 fields (deprecated - kept for backwards compatibility)
  round_id?: number;
  conversation_round?: number;
  is_first_conversation_free?: boolean;
  // v3.0 fields
  session_number?: number;
  cost_paid?: number;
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

// Jackpot queue information (v5.0)
export interface JackpotInfo {
  waitlist: number[];
  amount_per_user: number;
  total_distributed: number;
  codes_created: Array<{
    user_id: number;
    code: string;
    amount: number;
  }>;
}

export interface BreakerChatResponse {
  session_id: string;
  response: string;
  current_score: number;
  current_bk_level: number;
  next_threshold?: number | null; // v4.0: Next score threshold, null if at max level
  score_received: number;
  redemption_code?: RedemptionCode | null;
  is_blocked: boolean;
  session_finished: boolean;

  // v5.0: Jackpot waiting queue fields
  is_waiting_jackpot?: boolean;        // Whether user is in jackpot waiting queue
  waitlist_count?: number;             // Current queue size
  estimated_amount?: number;           // Estimated amount per user

  // v5.0: Jackpot trigger fields
  is_jackpot?: boolean;                // Whether jackpot was triggered
  jackpot_info?: JackpotInfo;          // Jackpot distribution details

  // v2.0 fields
  is_180_winner?: boolean;
}

export interface CreateSessionResponse {
  session_id: string;
  user_id: number;
  current_score: number;
  current_bk_level: number;
  next_threshold?: number | null; // v4.0: Next score threshold, null if at max level
  status: string;
  created_at: string;
  // v2.0 fields (deprecated - kept for backwards compatibility)
  round_id?: number;
  conversation_round?: number;
  is_first_conversation_free?: boolean;
  // v3.0 fields
  session_number?: number;
  cost_paid?: number;
}

export interface NextSessionCostResponse {
  cost: number;
  session_number?: number;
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
  next_threshold?: number | null; // v4.0: Next score threshold, null if at max level
  status: string;
  messages: BreakerMessage[];
  can_continue_chat: boolean;
}

export interface CodesListResponse {
  codes: RedemptionCode[];
}