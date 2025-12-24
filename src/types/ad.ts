// 后端返回的广告数据结构（原始格式）
export interface AdApiResponse {
  ad_id: number;
  team_id?: number;
  team_name: string; // 队伍名称
  content_text: string; // 队伍介绍
  content_image_url?: string; // 图片URL
  project_url?: string | null; // 项目链接
  cost_bk?: number;
  start_time: string;
  end_time: string;
  weight: number;
  impressions?: number;
  clicks?: number;
}

// 前端使用的广告数据结构（转换后）
export interface Advertisement {
  id: number;
  teamName: string; // 队伍名称
  description: string; // 队伍介绍
  imageUrl?: string; // 图片URL
  projectUrl?: string | null; // 项目链接（点击跳转）
  team_id?: number;
  start_time: string; // ISO string
  end_time: string; // ISO string
  status?: 'ON' | 'OFF';
  weight: number;
  impressions?: number;
  clicks?: number;
  created_at?: string;
  // 为了兼容老代码，保留这些字段
  title?: string;
  linkUrl?: string;
}

export interface AdQuoteResponse {
  unit_price: number;
  fixed_duration: number;
  total_cost: number;
}

export interface BuyAdRequest {
  content_text: string;
  content_image_url?: string;
  project_url?: string;
  // duration is fixed to 20min on backend, no need to send
}

export interface BuyAdResponse {
  ad_id: number;
  cost: number;
  duration_minutes: number;
  end_time: string;
}
