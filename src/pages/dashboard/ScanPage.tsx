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
      // Parse BoHack QR Code format: BoHack_{uid}_{timestamp}
      const bohackMatch = rawData.match(/^BoHack_(\d+)_\d+$/);

      if (bohackMatch) {
        const uid = parseInt(bohackMatch[1], 10);

        if (uid && uid > 0) {
          setIsProcessing(true);

          // Play success feedback (vibration)
          if (navigator.vibrate) navigator.vibrate(50);

          showToast(`扫描成功！即将跳转到钱包页面...`, "success");

          // Navigate to wallet page with UID parameter
          setTimeout(() => {
            navigate(`/wallet?uid=${uid}`);
          }, 500);
          return;
        }
      }

      // Fallback: Try to parse as JSON for other QR code formats
      try {
        const data: QrData = JSON.parse(rawData);

        setIsProcessing(true);

        // Transfer QR Code Logic
        if (data.action === 'transfer' && data.uid) {
          if (navigator.vibrate) navigator.vibrate(50);

          showToast(`Transfer QR Detected: Redirecting to wallet...`, "success");

          setTimeout(() => {
            navigate(`/wallet?uid=${data.uid}`);
          }, 500);
          return;
        }

        // Personal Profile / Check-in QR Logic (uid only)
        if (data.uid) {
          if (navigator.vibrate) navigator.vibrate(50);

          showToast(`User QR Detected: User ID: ${data.uid}`, "info");

          setTimeout(() => {
            navigate(`/wallet?uid=${data.uid}`);
          }, 500);
          return;
        }

        throw new Error("Invalid QR content");

      } catch (jsonError) {
        // Not JSON, not BoHack format
        throw new Error("Invalid QR code format");
      }

    } catch (e) {
      console.warn("Non-JSON or invalid QR code scanned", rawData);

      // Show error feedback
      if (!isProcessing) {
        setIsProcessing(true);
        if (navigator.vibrate) navigator.vibrate(200); // Distinct vibration for invalid

        showToast(`无效的二维码格式`, "error");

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
