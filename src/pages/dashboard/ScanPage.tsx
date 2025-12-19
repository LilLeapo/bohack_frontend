import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QrScannerView from '../../components/scanner/QrScannerView';
import { useToast } from '../../hooks/useToast';

interface QrData {
  action?: string;
  uid?: number;
  ts?: number;
}

const ScanPage = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleScan = (rawData: string) => {
    if (isProcessing) return;

    console.log('[ScanPage] Raw data:', rawData);

    try {
      // Attempt to parse JSON
      const data: QrData = JSON.parse(rawData);
      
      setIsProcessing(true);

      // 1. Transfer QR Code Logic
      if (data.action === 'transfer' && data.uid) {
        // Play success feedback (vibration)
        if (navigator.vibrate) navigator.vibrate(50);
        
        showToast(`Transfer QR Detected: Redirecting to transfer for User ${data.uid}...`, "success");

        // Small delay for UX
        setTimeout(() => {
          navigate(`/dashboard/transfer?uid=${data.uid}`);
        }, 500);
        return;
      }

      // 2. Personal Profile / Check-in QR Logic (uid only)
      if (data.uid) {
         if (navigator.vibrate) navigator.vibrate(50);

         // TODO: Determine if we are in "Check-in Mode" (Admin) or just viewing profile
         // For now, let's assume we view profile or start transfer
         showToast(`User QR Detected: User ID: ${data.uid}`, "info");
        
        // Default to transfer page for P2P scenario as per PRD
        setTimeout(() => {
             navigate(`/dashboard/transfer?uid=${data.uid}`);
        }, 500);
        return;
      }

      throw new Error("Invalid QR content");

    } catch (e) {
      console.warn("Non-JSON or invalid QR code scanned", rawData);
      
      // For testing purposes: Show what was scanned even if it's invalid JSON
      // This helps the user verify the camera is working
      if (!isProcessing) {
          setIsProcessing(true); // Lock it briefly
          if (navigator.vibrate) navigator.vibrate(200); // Distinct vibration for invalid
          
          showToast(`Scanned: ${rawData}`, "info");
          
          // Reset after 2 seconds to allow re-scanning
          setTimeout(() => {
              setIsProcessing(false);
          }, 2000);
      }
    }
  };

  const handleError = (error: string | Error) => {
    console.error("Scanner Error:", error);
    // Only show toast for critical errors, not every frame decode error
    const errStr = error.toString();
    if (errStr.includes('Camera') || errStr.includes('Permission')) {
        showToast(`Camera Error: ${errStr}`, "error");
    }
  };

  return (
    <div className="h-screen w-full bg-black">
      <QrScannerView 
        onScan={handleScan} 
        onError={handleError}
        onClose={() => navigate('/dashboard')} 
      />
    </div>
  );
};

export default ScanPage;
