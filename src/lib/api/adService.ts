import client from './client';
import { Advertisement, AdQuoteResponse, BuyAdRequest, BuyAdResponse } from '../../types/ad';
import { ApiResponse } from '../../types/api';

export const adService = {
  // Get current active ads
  getCurrentAds: async () => {
    return client.get<unknown, ApiResponse<Advertisement[]>>('/game/advertisements/current');
  },

  // Get ad quote (price check)
  getQuote: async () => {
    return client.get<unknown, ApiResponse<AdQuoteResponse>>('/game/advertisements/quote');
  },

  // Purchase an ad
  buyAd: async (data: BuyAdRequest) => {
    return client.post<unknown, ApiResponse<BuyAdResponse>>('/game/advertisements', data);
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
