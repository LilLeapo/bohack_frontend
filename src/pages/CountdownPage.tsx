import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "./CountdownPage.css";

const TOTAL_TIME = 180; // 3分钟 = 180秒
const ALERT_TIME = 30; // 30秒时提醒

const CountdownPage = () => {
    const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
    const [isRunning, setIsRunning] = useState(true); // 自动开始
    const [hasPlayed30SecAlert, setHasPlayed30SecAlert] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // 初始化音频（使用浏览器原生的beep sound）
    useEffect(() => {
        // 创建音频上下文来生成提示音
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
            const audioContext = new AudioContext();

            // "噔噔_噔噔" 节奏的提示音
            const playBeep = () => {
                const playTone = (startTime: number) => {
                    const oscillator = audioContext.createOscillator();
                    const gainNode = audioContext.createGain();

                    oscillator.connect(gainNode);
                    gainNode.connect(audioContext.destination);

                    oscillator.frequency.value = 880; // 高频率，更清脆
                    oscillator.type = 'sine';

                    gainNode.gain.setValueAtTime(0.4, startTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.15);

                    oscillator.start(startTime);
                    oscillator.stop(startTime + 0.15);
                };

                const now = audioContext.currentTime;
                // 第一个"噔"
                playTone(now);
                // 第二个"噔"（紧接着）
                playTone(now + 0.2);
                // 停顿
                // 第三个"噔"
                playTone(now + 0.6);
                // 第四个"噔"
                playTone(now + 0.8);
            };

            audioRef.current = { play: playBeep } as any;

            // 暴露到全局 window 对象，方便控制台调试
            (window as any).playCountdownAlert = playBeep;
            console.log('💡 提示：你可以在控制台运行 playCountdownAlert() 来测试音效');
        }
    }, []);

    // 倒计时逻辑
    useEffect(() => {
        let interval: NodeJS.Timeout | null = null;

        if (isRunning && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => {
                    const newTime = prev - 1;

                    // 当剩余30秒时播放提示音
                    if (newTime === ALERT_TIME && !hasPlayed30SecAlert) {
                        playAlertSound();
                        setHasPlayed30SecAlert(true);
                    }

                    // 倒计时结束
                    if (newTime === 0) {
                        setIsRunning(false);
                        playAlertSound();
                    }

                    return newTime;
                });
            }, 1000);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isRunning, timeLeft, hasPlayed30SecAlert]);

    // 播放提示音
    const playAlertSound = () => {
        if (audioRef.current) {
            try {
                audioRef.current.play();
            } catch (error) {
                console.error("播放提示音失败:", error);
            }
        }
    };

    // 重置
    const resetTimer = () => {
        setTimeLeft(TOTAL_TIME);
        setIsRunning(true); // 重置后自动开始
        setHasPlayed30SecAlert(false);
    };

    // 格式化时间显示
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    };

    // 判断是否进入警告状态
    const isWarning = timeLeft <= ALERT_TIME && timeLeft > 0;
    const isFinished = timeLeft === 0;

    return (
        <div className="countdown-page">
            {/* 背景图片 */}
            <div className="countdown-background"></div>

            {/* 中心大时钟 */}
            <div className={`countdown-display ${isWarning ? "warning" : ""} ${isFinished ? "finished" : ""}`}>
                <div className="countdown-time">
                    {formatTime(timeLeft)}
                </div>
            </div>

            {/* 左下角重置按钮 */}
            <button className="countdown-reset-btn" onClick={resetTimer}>
                🔄 重置
            </button>
        </div>
    );
};

export default CountdownPage;
