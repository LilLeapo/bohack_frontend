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

        // Debug: Allow all ads for now to check connectivity
        // Handle TS mismatch with runtime interceptor
        const rawResponse = response as any;
        const validAds = Array.isArray(rawResponse) 
            ? rawResponse 
            : (Array.isArray(rawResponse.data) ? rawResponse.data : []);
            
        console.log("Ad Debug: Showing all ads without filtering", validAds);
        
        // Original filtering logic commented out for debugging
        /*
        const validAds = response.data.data.filter(ad => {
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
        */
        
        console.log("Ad Debug: Valid Ads for Display", validAds); // Debug output
        
        // Sort by weight (desc) then created_at (desc) - Backend should handle this, but frontend can ensure
        // Assuming backend handles sorting as per requirements: weight desc, created_at desc
        
        setAds(validAds);
      } catch (error) {
        console.error('Failed to fetch ads:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAds();
    
    // Poll for new ads every minute
    const pollInterval = setInterval(fetchAds, 60000);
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
  if (ads.length === 0) {
      return (
          <div className="w-full py-4 bg-gray-900 text-center text-gray-500 border-b border-gray-800">
              [Debug] No Ads Available (Check Console for 'Ad Debug')
          </div>
      );
  }

  const currentAd = ads[currentIndex];
  const endTime = new Date(currentAd.end_time);
  
  // Calculate remaining minutes for display
  const now = new Date();
  const diffMs = endTime.getTime() - now.getTime();
  const diffMins = Math.ceil(diffMs / 60000);

  return (
    <section className="py-8 bg-black border-y border-white/10 overflow-hidden relative">
       {/* Background accent */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 opacity-50" />
      
      <Container>
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          
          {/* Label */}
          <div className="flex items-center gap-2 text-primary font-mono text-sm font-bold uppercase tracking-wider min-w-max">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
            </span>
            Live Promotion
          </div>

          {/* Ad Content */}
          <div className="flex-1 w-full max-w-4xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentAd.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6 backdrop-blur-sm hover:border-primary/50 transition-colors group"
              >
                <div className="flex items-start md:items-center gap-4 md:gap-6">
                  {currentAd.content_image_url && (
                    <div className="flex-shrink-0">
                      <img 
                        src={currentAd.content_image_url} 
                        alt="Ad Logo" 
                        className="w-12 h-12 md:w-16 md:h-16 rounded object-cover border border-white/10"
                      />
                    </div>
                  )}
                  
                  <div className="flex-1">
                    <p className="text-lg md:text-xl font-medium text-white mb-2 font-mono leading-relaxed">
                      {currentAd.content_text}
                    </p>
                    
                    <div className="flex flex-wrap items-center gap-4 text-xs md:text-sm text-gray-400">
                      {currentAd.team_id && (
                        <span className="bg-white/10 px-2 py-0.5 rounded text-gray-300">
                          Team #{currentAd.team_id}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                         <Clock className="w-3 h-3" /> Ends in {diffMins}m
                      </span>
                    </div>
                  </div>

                  {currentAd.link_url && (
                    <a 
                      href={currentAd.link_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      onClick={() => handleAdClick(currentAd)}
                      className="hidden md:flex items-center gap-2 bg-primary/20 hover:bg-primary/30 text-primary px-4 py-2 rounded-full transition-colors font-medium text-sm group-hover:scale-105"
                    >
                      Visit <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
                
                {/* Mobile Link */}
                {currentAd.link_url && (
                  <a 
                    href={currentAd.link_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    onClick={() => handleAdClick(currentAd)}
                    className="md:hidden mt-4 flex items-center justify-center gap-2 w-full bg-primary/20 hover:bg-primary/30 text-primary px-4 py-2 rounded transition-colors font-medium text-sm"
                  >
                    Visit Project <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Progress / Indicators */}
          {ads.length > 1 && (
            <div className="flex gap-1.5 self-center md:self-end md:flex-col">
              {ads.map((_, idx) => (
                <div 
                  key={idx}
                  className={cn(
                    "w-2 h-2 rounded-full transition-all duration-300",
                    idx === currentIndex ? "bg-primary scale-125" : "bg-white/20"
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
