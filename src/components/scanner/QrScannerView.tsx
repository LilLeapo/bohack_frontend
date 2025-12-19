import { useEffect, useRef, useState } from 'react';
import QrScanner from './qr-scanner.min.js'; // Importing from local folder
import Button from '../ui/Button';
import { Camera, Zap, ZapOff, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface QrScannerViewProps {
  onScan: (result: string) => void;
  onError?: (error: string | Error) => void;
  onClose?: () => void;
}

const QrScannerView = ({ onScan, onError, onClose }: QrScannerViewProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<QrScanner | null>(null);
  const [hasFlash, setHasFlash] = useState(false);
  const [isFlashOn, setIsFlashOn] = useState(false);
  const [status, setStatus] = useState<string>('Initializing camera...');
  const navigate = useNavigate();

  useEffect(() => {
    if (!videoRef.current) return;

    // Initialize Scanner
    // Explicitly set worker path to the public file
    QrScanner.WORKER_PATH = '/qr-scanner-worker.min.js';

    const scanner = new QrScanner(
      videoRef.current,
      (result: { data: string }) => {
        if (result?.data) {
          onScan(result.data);
        }
      },
      {
        onDecodeError: (error: string | Error) => {
          // onError?.(error); // Optional: ignore frequent decode errors
        },
        highlightScanRegion: true,
        highlightCodeOutline: true,
        // preferredCamera: 'environment' // Commented out to allow default camera (e.g. laptop webcam)
      }
    );

    scannerRef.current = scanner;

    const startScanner = async () => {
      try {
        setStatus('Checking for cameras...');
        
        // Check if cameras exist
        const cameras = await QrScanner.listCameras(true);
        console.log('Available cameras:', cameras);
        
        if (cameras.length === 0) {
            setStatus('No camera devices found. Please ensure your camera is connected and permissions are granted.');
            return;
        }

        setStatus('Starting camera...');
        await scanner.start();
        setStatus('Scanning...');
        
        const flashAvailable = await scanner.hasFlash();
        setHasFlash(flashAvailable);
      } catch (e) {
        console.error('Camera start error:', e);
        const errorMessage = e instanceof Error ? e.message : String(e);
        
        // Handle common errors with user-friendly messages
        if (errorMessage.includes('Permission denied')) {
            setStatus('Camera permission denied. Please reset permissions in your browser settings.');
        } else if (errorMessage.includes('Device not found') || errorMessage.includes('Camera not found')) {
            setStatus(`Camera not found (Found ${await QrScanner.listCameras().then(c => c.length).catch(() => 0)} devices).`);
        } else {
            setStatus(`Camera error: ${errorMessage}`);
        }
        
        onError?.(e instanceof Error ? e : new Error(String(e)));
      }
    };

    startScanner();

    return () => {
      scanner.stop();
      scanner.destroy();
    };
  }, [onScan, onError]);

  const toggleFlash = async () => {
    if (scannerRef.current && hasFlash) {
      await scannerRef.current.toggleFlash();
      setIsFlashOn(scannerRef.current.isFlashOn());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4 bg-gradient-to-b from-black/60 to-transparent">
        <Button 
          variant="secondary" 
          size="sm" 
          onClick={onClose || (() => navigate(-1))}
          className="bg-black/40 border-none text-white hover:bg-black/60 backdrop-blur-md"
        >
          <X className="w-5 h-5" />
        </Button>
        <span className="text-white font-medium text-sm tracking-wider">SCAN QR CODE</span>
        <div className="w-9" /> {/* Spacer for centering */}
      </div>

      {/* Video Container */}
      <div className="flex-1 relative flex items-center justify-center overflow-hidden bg-black">
        <video 
          ref={videoRef} 
          className="absolute w-full h-full object-cover"
        />
        
        {/* Visual Guide Overlay */}
        <div className="absolute inset-0 border-[40px] border-black/50 pointer-events-none box-border flex items-center justify-center">
             {/* Corner Markers */}
            <div className="relative w-64 h-64 border-2 border-white/20 rounded-lg">
                <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-accent-blue -mt-1 -ml-1 rounded-tl-md"></div>
                <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-accent-blue -mt-1 -mr-1 rounded-tr-md"></div>
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-accent-blue -mb-1 -ml-1 rounded-bl-md"></div>
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-accent-blue -mb-1 -mr-1 rounded-br-md"></div>
            </div>
        </div>

        {/* Status Text */}
        <div className="absolute bottom-32 left-0 right-0 text-center px-4">
             <p className="text-white/80 text-sm bg-black/40 inline-block px-3 py-1 rounded-full backdrop-blur-sm">
                {status}
             </p>
        </div>
      </div>

      {/* Controls Footer */}
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent flex justify-center gap-6 pb-10">
        {hasFlash && (
          <Button
            variant="secondary"
            onClick={toggleFlash}
            className={`rounded-full w-12 h-12 p-0 flex items-center justify-center border-none transition-colors ${
              isFlashOn ? 'bg-yellow-400 text-black hover:bg-yellow-500' : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-md'
            }`}
          >
            {isFlashOn ? <Zap className="w-5 h-5 fill-current" /> : <ZapOff className="w-5 h-5" />}
          </Button>
        )}
      </div>
    </div>
  );
};

export default QrScannerView;
