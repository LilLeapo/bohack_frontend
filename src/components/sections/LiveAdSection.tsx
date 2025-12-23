import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Advertisement } from '../../types/ad';
import { adService } from '../../lib/api/adService';
import Container from '../ui/Container';
import { ExternalLink, Clock } from 'lucide-react';
import cn from '../../utils/cn';

const LiveAdSection = () => {
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const rotationInterval = useRef<NodeJS.Timeout | null>(null);

  // Fetch active ads
  useEffect(() => {
    const fetchAds = async () => {
      try {
        const response = await adService.getCurrentAds();
        console.log("Ad Debug: Full Response Body", response); // Debug output

        // 获取广告数据
        const rawResponse = response as any;
        const adsData = Array.isArray(rawResponse) 
            ? rawResponse 
            : (Array.isArray(rawResponse.data) ? rawResponse.data : []);
        
        // 前端过滤：只显示有效的广告
        const now = new Date();
        const validAds = adsData.filter((ad: Advertisement) => {
          const endTime = new Date(ad.end_time);
          const startTime = new Date(ad.start_time);
          const isStatusOn = ad.status === 'ON';
          const isStarted = now >= startTime;
          const isNotExpired = now <= endTime;
          
          if (!isStatusOn || !isStarted || !isNotExpired) {
             console.log(`Ad Debug: Filtered out ad ${ad.id}`, { isStatusOn, isStarted, isNotExpired, ad });
          }
          
          return isStatusOn && isStarted && isNotExpired;
        });
        
        console.log("Ad Debug: Valid Ads for Display", validAds); // Debug output
        
        // 按权重和创建时间排序（后端应该已处理，前端确保一致性）
        // 权重高的优先，权重相同按创建时间降序
        
        setAds(validAds);
      } catch (error) {
        console.error('Failed to fetch ads:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAds();
    
    // Poll for new ads every 120 seconds (2 minutes)
    const pollInterval = setInterval(fetchAds, 120000);
    return () => clearInterval(pollInterval);
  }, []);

  // Smart Rotation Logic
  useEffect(() => {
    if (ads.length <= 1) return;

    const rotate = () => {
      setCurrentIndex((prev) => (prev + 1) % ads.length);
    };

    rotationInterval.current = setInterval(rotate, 8000); // 8 seconds rotation (within 5-10s range)

    return () => {
      if (rotationInterval.current) clearInterval(rotationInterval.current);
    };
  }, [ads.length]);

  // Report impression when ad changes
  useEffect(() => {
    if (ads.length > 0) {
      const currentAd = ads[currentIndex];
      // Fire and forget impression report
      adService.reportImpression(currentAd.id).catch(err => console.error('Impression report failed', err));
    }
  }, [currentIndex, ads]);

  const handleAdClick = (ad: Advertisement) => {
    adService.reportClick(ad.id).catch(err => console.error('Click report failed', err));
  };

  if (loading) return null;
  if (ads.length === 0) return null; // 没有广告时不显示任何内容

  const currentAd = ads[currentIndex];
  const endTime = new Date(currentAd.end_time);
  
  // Calculate remaining minutes for display
  const now = new Date();
  const diffMs = endTime.getTime() - now.getTime();
  const diffMins = Math.ceil(diffMs / 60000);

  return (
    <section className="py-3 bg-gradient-to-r from-black via-neutral-950 to-black border-b border-primary/20 overflow-hidden relative">
       {/* Background accent - 更细腻的背景 */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/3 via-primary/5 to-primary/3 opacity-50" />
      
      <Container>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 relative z-10">
          
          {/* Label - 更紧凑 */}
          <div className="flex items-center gap-2 text-primary font-mono text-xs font-bold uppercase tracking-wider min-w-max">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Live
          </div>

          {/* Ad Content - 紧凑型横幅样式 */}
          <div className="flex-1 w-full max-w-5xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentAd.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                className="flex items-center gap-3 md:gap-4 group"
              >
                {currentAd.imageUrl && (
                  <div className="flex-shrink-0">
                    <img 
                      src={currentAd.imageUrl} 
                      alt="Ad Logo" 
                      className="w-10 h-10 md:w-12 md:h-12 rounded object-cover border border-white/20"
                    />
                  </div>
                )}
                
                <div className="flex-1 min-w-0">
                  <p className="text-sm md:text-base font-medium text-white/90 truncate font-mono">
                    {currentAd.title}
                  </p>
                  
                  <div className="flex flex-wrap items-center gap-2 md:gap-3 text-xs text-gray-500 mt-0.5">
                    {currentAd.team_id && (
                      <span className="bg-white/5 px-1.5 py-0.5 rounded text-gray-400">
                        Team #{currentAd.team_id}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                       <Clock className="w-3 h-3" /> {diffMins}m
                    </span>
                  </div>
                </div>

                {currentAd.linkUrl && (
                  <a 
                    href={currentAd.linkUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    onClick={() => handleAdClick(currentAd)}
                    className="flex-shrink-0 flex items-center gap-1.5 bg-primary/10 hover:bg-primary/20 text-primary px-3 py-1.5 md:px-4 md:py-2 rounded-full transition-all font-medium text-xs md:text-sm border border-primary/20 hover:border-primary/40"
                  >
                    <span className="hidden sm:inline">Visit</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Progress / Indicators - 更小的指示器 */}
          {ads.length > 1 && (
            <div className="flex gap-1 self-center">
              {ads.map((_, idx) => (
                <div 
                  key={idx}
                  className={cn(
                    "w-1.5 h-1.5 rounded-full transition-all duration-300",
                    idx === currentIndex ? "bg-primary w-4" : "bg-white/20"
                  )}
                />
              ))}
            </div>
          )}

        </div>
      </Container>
    </section>
  );
};

export default LiveAdSection;
