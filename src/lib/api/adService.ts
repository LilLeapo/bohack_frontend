import client from './client';
import { Advertisement, AdQuoteResponse, BuyAdRequest, BuyAdResponse } from '../../types/ad';
import { ApiResponse } from '../../types/api';

// 后端广告数据格式
interface BackendAdvertisement {
  ad_id: number;
  team_id?: number;
  content_text: string;
  content_image_url?: string;
  link_url?: string; // 后端可能返回的链接字段
  cost_bk: number;
  start_time: string;
  end_time: string;
  weight: number;
  impressions: number;
  clicks: number;
}

// 将后端格式转换为前端格式
const transformAdvertisement = (backendAd: BackendAdvertisement): Advertisement => ({
  id: backendAd.ad_id,
  title: backendAd.content_text,
  imageUrl: backendAd.content_image_url,
  linkUrl: backendAd.link_url, // 如果后端没有这个字段，会是 undefined
  team_id: backendAd.team_id,
  start_time: backendAd.start_time,
  end_time: backendAd.end_time,
  status: 'ON', // 后端返回的都是有效广告，状态都是 ON
  weight: backendAd.weight,
  impressions: backendAd.impressions,
  clicks: backendAd.clicks,
});

export const adService = {
  // Get current active ads
  getCurrentAds: async () => {
    const response = await client.get<unknown, ApiResponse<BackendAdvertisement[]>>('/v1/game/advertisements/current');
    
    // 转换后端数据格式为前端格式
    if (response.data && Array.isArray(response.data)) {
      const transformedData = response.data.map(transformAdvertisement);
      return {
        ...response,
        data: transformedData
      } as ApiResponse<Advertisement[]>;
    }
    
    return response as ApiResponse<Advertisement[]>;
  },

  // Get ad quote (price check)
  getQuote: async () => {
    return client.get<unknown, ApiResponse<AdQuoteResponse>>('/v1/game/advertisements/quote');
  },

  // Purchase an ad
  buyAd: async (data: BuyAdRequest) => {
    return client.post<unknown, ApiResponse<BuyAdResponse>>('/v1/game/advertisements', data);
  },

  // Report impression (analytics)
  reportImpression: async (adId: number) => {
    // 根据 API 文档，上报曝光量的接口
    return client.post(`/v1/game/advertisements/${adId}/impression`);
  },
  
  // Report click (analytics)
  reportClick: async (adId: number) => {
    // 根据 API 文档，上报点击量的接口
    return client.post(`/v1/game/advertisements/${adId}/click`);
  }
};
