import client from './client';
import { Advertisement, AdApiResponse, AdQuoteResponse, BuyAdRequest, BuyAdResponse } from '../../types/ad';
import { ApiResponse } from '../../types/api';

/**
 * 将后端返回的广告数据转换为前端使用的格式
 */
const transformAdData = (apiAd: AdApiResponse): Advertisement => {
  return {
    id: apiAd.ad_id,
    teamName: apiAd.team_name, // 队伍名称
    description: apiAd.content_text, // 队伍介绍
    imageUrl: apiAd.content_image_url, // 图片URL
    projectUrl: apiAd.project_url, // 项目链接
    team_id: apiAd.team_id,
    start_time: apiAd.start_time,
    end_time: apiAd.end_time,
    weight: apiAd.weight,
    impressions: apiAd.impressions,
    clicks: apiAd.clicks,
    // 兼容老字段
    title: apiAd.content_text,
    linkUrl: apiAd.project_url || undefined
  };
};

export const adService = {
  // Get current active ads
  getCurrentAds: async (): Promise<ApiResponse<Advertisement[]>> => {
    const response = await client.get<unknown, ApiResponse<AdApiResponse[]>>('v1/game/advertisements/current');

    // 转换数据格式
    if (response.data && Array.isArray(response.data)) {
      return {
        ...response,
        data: response.data.map(transformAdData)
      } as ApiResponse<Advertisement[]>;
    }

    // 如果没有数据，返回空数组
    return {
      ...response,
      data: []
    };
  },

  // Get ad quote (price check)
  getQuote: async () => {
    return client.get<unknown, ApiResponse<AdQuoteResponse>>('v1/game/advertisements/quote');
  },

  // Purchase an ad
  buyAd: async (data: BuyAdRequest) => {
    return client.post<unknown, ApiResponse<BuyAdResponse>>('v1/game/advertisements', data);
  },

  // Report impression (analytics)
  reportImpression: async (adId: number) => {
    // Assuming there might be an analytics endpoint, or we just use a generic event endpoint
    // For now, we'll assume a specific endpoint or skip if not in requirements yet, 
    // but F4 mentions analytics. Let's add a placeholder or specific endpoint if backend supports it.
    // If backend doesn't have a specific impression endpoint yet, we can skip or add later.
    // Based on PRD, backend needs to record impressions. 
    // Usually this is done via a separate beacon or POST request.
    return client.post(`/game/advertisements/${adId}/impression`);
  },

  // Report click (analytics)
  reportClick: async (adId: number) => {
    return client.post(`/game/advertisements/${adId}/click`);
  }
};
