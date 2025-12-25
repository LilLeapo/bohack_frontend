import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import QrScannerView from '../../components/scanner/QrScannerView';
import { useToast } from '../../hooks/useToast';
import { adminService } from '../../lib/api/adminService';


interface QrData {
  action?: string;
  uid?: number;
  ts?: number;
}

const ScanPage = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  // Cache admin permission check to avoid repeated API calls
  const isAdminRef = useRef<boolean | null>(null);

  const checkIsAdmin = async () => {
    if (isAdminRef.current !== null) {
      console.log('[ScanPage] Admin permission cached:', isAdminRef.current);
      return isAdminRef.current;
    }

    console.log('[ScanPage] Checking admin permission...');
    try {
      const isAdmin = await adminService.verifyAdminPermission();
      isAdminRef.current = isAdmin;
      console.log('[ScanPage] Admin permission result:', isAdmin);
      return isAdmin;
    } catch (e) {
      console.warn('[ScanPage] Failed to verify admin permission', e);
    }
    isAdminRef.current = false;
    console.log('[ScanPage] Admin permission defaulted to false');
    return false;
  }

  const handleUidScan = async (uid: number) => {
    console.log('[ScanPage] handleUidScan called with uid:', uid);
    setIsProcessing(true);
    if (navigator.vibrate) navigator.vibrate(50);

    try {
      const isAdmin = await checkIsAdmin();
      console.log('[ScanPage] isAdmin:', isAdmin, 'for uid:', uid);

      if (isAdmin) {
        console.log('[ScanPage] Admin mode: Performing check-in for uid:', uid);
        showToast(`Admin Check-in: Processing User ${uid}...`, "info");

        try {
          const res = await adminService.checkInUser(uid);
          console.log('[ScanPage] Check-in API response:', res);
          if (res.code === 0) {
            showToast(`Check-in Successful for User ${uid}`, "success");
          } else {
            showToast(`Check-in Failed: ${res.message}`, "error");
          }
        } catch (err: any) {
          console.error('[ScanPage] Check-in API error:', err);
          showToast(`Check-in Error: ${err.message || 'Unknown error'}`, "error");
        }

        // Allow scanning next user after a short delay
        setTimeout(() => {
          console.log('[ScanPage] Ready for next scan');
          setIsProcessing(false);
        }, 2000);

      } else {
        // Normal user: Navigate to transfer page
        console.log('[ScanPage] Normal user mode: Navigating to wallet with uid:', uid);
        showToast(`User QR Detected: User ID: ${uid}`, "info");
        setTimeout(() => {
          console.log('[ScanPage] Executing navigation to /wallet?uid=' + uid);
          navigate(`/wallet?uid=${uid}`);
        }, 500);
      }
    } catch (e) {
      console.error('[ScanPage] Error in handleUidScan:', e);
      setIsProcessing(false);
      showToast("Error processing scan", "error");
    }
  };

  const handleScan = (rawData: string) => {
    if (isProcessing) return;

    console.log('[ScanPage] Raw data:', rawData);

    try {
      // Parse BoHack QR Code format: BoHack_{uid}_{timestamp}
      const bohackMatch = rawData.match(/^BoHack_(\d+)_\d+$/);

      if (bohackMatch) {
        const uid = parseInt(bohackMatch[1], 10);
        console.log('[ScanPage] BoHack QR format detected, extracted uid:', uid);

        if (uid && uid > 0) {
          handleUidScan(uid);
          return;
        }
      }

      // Fallback: Try to parse as JSON for other QR code formats
      try {
        const data: QrData = JSON.parse(rawData);
        console.log('[ScanPage] Parsed JSON QR data:', data);

        setIsProcessing(true);

        // Transfer QR Code Logic
        if (data.action === 'transfer' && data.uid) {
          console.log('[ScanPage] Transfer QR detected, uid:', data.uid);
          if (navigator.vibrate) navigator.vibrate(50);

          showToast(`Transfer QR Detected: Redirecting to wallet...`, "success");

          setTimeout(() => {
            console.log('[ScanPage] Navigating to /wallet?uid=' + data.uid);
            navigate(`/wallet?uid=${data.uid}`);
          }, 500);
          return;
        }

        // Personal Profile / Check-in QR Logic (uid only)
        if (data.uid) {
          console.log('[ScanPage] Profile/Check-in QR detected, uid:', data.uid);
          handleUidScan(data.uid);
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
        onClose={() => navigate('/profile')}
      />
    </div>
  );
};

export default ScanPage;
