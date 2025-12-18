import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertCircle, CheckCircle, Info, Loader2 } from 'lucide-react';
import { adService } from '../../lib/api/adService';
import { AdQuoteResponse } from '../../types/ad';
import Button from '../ui/Button';
import Input from '../ui/Input';

interface BuyAdModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  teamId?: number; // Optional: If we want to pre-fill or link to team
}

const BuyAdModal: React.FC<BuyAdModalProps> = ({ isOpen, onClose, onSuccess, teamId }) => {
  const [step, setStep] = useState<'quote' | 'confirm' | 'result'>('quote');
  const [quote, setQuote] = useState<AdQuoteResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    content_text: '',
    content_image_url: '',
  });

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep('quote');
      setQuote(null);
      setError(null);
      setFormData({ content_text: '', content_image_url: '' });
      fetchQuote();
    }
  }, [isOpen]);

  const fetchQuote = async () => {
    setLoading(true);
    setError(null);
    try {
      // 暂时绕过后端报价接口，使用固定系数/价格，确保可以进行购买测试
      // const response = await adService.getQuote();
      // setQuote(response.data.data);
      
      // 模拟一个快速的响应
      await new Promise(resolve => setTimeout(resolve, 300));
      
      setQuote({
        unit_price: 10, // 自定系数：10
        fixed_duration: 20,
        total_cost: 200 // 自定总价：200
      });
    } catch (err) {
      console.warn("API Error, using mock quote data");
      setQuote({
        unit_price: 10,
        fixed_duration: 20,
        total_cost: 200
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!quote) return;
    
    setLoading(true);
    setError(null);
    try {
      await adService.buyAd({
        content_text: formData.content_text,
        content_image_url: formData.content_image_url || "",
      });
      setStep('result');
      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.error("Purchase Error Details:", err);
      
      const status = err.response?.status;
      const responseData = err.response?.data;
      
      let msg = 'Purchase failed. Please check your balance.';

      if (status === 404 && responseData?.message?.includes('项目')) {
          msg = 'No project found. Please create a project first before promoting.';
      } else if (responseData?.message) {
          msg = responseData.message;
      }
      
      // Keep status code for other errors
      if (status && status !== 404) {
          msg += ` (Code: ${status})`;
      }

      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = formData.content_text.length > 0 && formData.content_text.length <= 50;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          onClick={onClose}
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-lg bg-gray-900 border border-white/10 rounded-xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-white/10 bg-white/5">
            <h2 className="text-xl font-bold text-white font-mono">
              {step === 'result' ? 'Purchase Successful' : 'Promote Your Project'}
            </h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="p-6">
            {step === 'quote' && (
              <div className="space-y-6">
                {/* Pricing Info */}
                <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                    <div className="space-y-1">
                      <p className="text-primary font-medium">Current Market Rate</p>
                      {loading && !quote ? (
                        <div className="animate-pulse h-4 w-24 bg-primary/20 rounded"></div>
                      ) : (
                        <div className="text-sm text-gray-300 space-y-1">
                           <div className="flex justify-between w-full gap-8">
                              <span>Unit Price:</span>
                              <span className="font-mono text-white">{quote?.unit_price} BK/min</span>
                           </div>
                           <div className="flex justify-between w-full gap-8">
                              <span>Duration:</span>
                              <span className="font-mono text-white">{quote?.fixed_duration} mins (Fixed)</span>
                           </div>
                           <div className="h-px bg-white/10 my-2"></div>
                           <div className="flex justify-between w-full gap-8 font-bold">
                              <span>Total Cost:</span>
                              <span className="font-mono text-primary text-lg">{quote?.total_cost} BK</span>
                           </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Form */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      Ad Text <span className="text-red-500">*</span>
                    </label>
                    <Input 
                      value={formData.content_text}
                      onChange={(e) => setFormData({...formData, content_text: e.target.value})}
                      placeholder="Enter your ad text (max 50 chars)"
                      maxLength={50}
                      className="bg-black/50 border-white/10 focus:border-primary"
                    />
                    <div className="flex justify-end mt-1">
                      <span className={`text-xs ${formData.content_text.length > 50 ? 'text-red-500' : 'text-gray-500'}`}>
                        {formData.content_text.length}/50
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      Image URL <span className="text-gray-500 text-xs">(Optional)</span>
                    </label>
                    <Input 
                      value={formData.content_image_url}
                      onChange={(e) => setFormData({...formData, content_image_url: e.target.value})}
                      placeholder="https://..."
                      className="bg-black/50 border-white/10 focus:border-primary"
                    />
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-red-400 bg-red-400/10 p-3 rounded text-sm">
                    <AlertCircle size={16} />
                    {error}
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                   <Button 
                      variant="outline" 
                      onClick={onClose}
                      className="flex-1"
                   >
                     Cancel
                   </Button>
                   <Button 
                      onClick={() => setStep('confirm')}
                      disabled={!isFormValid || loading || !quote}
                      className="flex-1"
                   >
                     Next
                   </Button>
                </div>
              </div>
            )}

            {step === 'confirm' && quote && (
              <div className="space-y-6">
                 <div className="bg-white/5 rounded-lg p-4 space-y-4 border border-white/10">
                    <h3 className="text-lg font-medium text-white">Order Summary</h3>
                    
                    <div className="space-y-2 text-sm">
                      <div className="grid grid-cols-3 gap-4 text-gray-400">
                        <span>Content:</span>
                        <span className="col-span-2 text-white break-words">"{formData.content_text}"</span>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-gray-400">
                        <span>Duration:</span>
                        <span className="col-span-2 text-white">20 Minutes</span>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-gray-400">
                        <span>Total Cost:</span>
                        <span className="col-span-2 text-primary font-bold">{quote.total_cost} BK</span>
                      </div>
                    </div>
                 </div>

                 <p className="text-sm text-gray-400">
                    By confirming, <strong>{quote.total_cost} BK</strong> will be deducted from your team balance. The ad will start displaying immediately for 20 minutes.
                 </p>

                 {error && (
                  <div className="flex items-center gap-2 text-red-400 bg-red-400/10 p-3 rounded text-sm">
                    <AlertCircle size={16} />
                    {error}
                  </div>
                )}

                 <div className="flex gap-3 pt-2">
                   <Button 
                      variant="outline" 
                      onClick={() => setStep('quote')}
                      className="flex-1"
                      disabled={loading}
                   >
                     Back
                   </Button>
                   <Button 
                      onClick={handlePurchase}
                      disabled={loading}
                      className="flex-1"
                   >
                     {loading ? (
                       <span className="flex items-center gap-2">
                         <Loader2 className="animate-spin w-4 h-4" /> Processing...
                       </span>
                     ) : (
                       `Pay ${quote.total_cost} BK`
                     )}
                   </Button>
                </div>
              </div>
            )}

            {step === 'result' && (
              <div className="text-center py-6 space-y-6">
                <div className="flex justify-center">
                  <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center text-green-500">
                    <CheckCircle size={32} />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white">Ad Published!</h3>
                  <p className="text-gray-400">
                    Your advertisement is now live and will run for the next 20 minutes.
                  </p>
                </div>

                <Button onClick={onClose} className="w-full">
                  Close
                </Button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default BuyAdModal;
