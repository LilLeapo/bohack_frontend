
export interface Advertisement {
  id: number;
  title: string;
  imageUrl?: string;
  linkUrl?: string;
  team_id?: number;
  start_time: string; // ISO string
  end_time: string; // ISO string
  status: 'ON' | 'OFF';
  weight: number;
  impressions?: number;
  clicks?: number;
  created_at?: string;
}

export interface AdQuoteResponse {
  unit_price: number;
  fixed_duration: number;
  total_cost: number;
}

export interface BuyAdRequest {
  content_text: string;
  content_image_url?: string;
  // duration is fixed to 20min on backend, no need to send
}

export interface BuyAdResponse {
  ad_id: number;
  cost: number;
  duration_minutes: number;
  end_time: string;
}
