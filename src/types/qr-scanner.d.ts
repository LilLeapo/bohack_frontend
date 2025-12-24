declare module '*/qr-scanner.min.js' {
    export default class QrScanner {
        static WORKER_PATH: string;
        static listCameras(requestPermission?: boolean): Promise<Array<{ id: string; label: string }>>;
        constructor(
            video: HTMLVideoElement,
            onDecode: (result: { data: string }) => void,
            options?: {
                onDecodeError?: (error: string | Error) => void;
                highlightScanRegion?: boolean;
                highlightCodeOutline?: boolean;
                preferredCamera?: 'environment' | 'user';
                maxScansPerSecond?: number;
                calculateScanRegion?: (video: HTMLVideoElement) => { x: number; y: number; width: number; height: number; };
            }
        );
        start(): Promise<void>;
        stop(): void;
        destroy(): void;
        hasFlash(): Promise<boolean>;
        toggleFlash(): Promise<void>;
        isFlashOn(): boolean;
    }
}
