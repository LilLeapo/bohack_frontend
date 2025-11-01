import { useEffect, useRef } from 'react';
/**
 * 滚动性能优化钩子
 * 用于监控和优化滚动性能，防止卡顿
 */
export const useScrollPerformance = () => {
    const lastScrollTimeRef = useRef(0);
    const frameIdRef = useRef(null);
    useEffect(() => {
        // 优化滚动事件处理
        const handleScroll = () => {
            const now = performance.now();
            // 限制滚动事件处理频率（最大 60fps）
            if (now - lastScrollTimeRef.current < 16) {
                return;
            }
            lastScrollTimeRef.current = now;
            // 使用 requestAnimationFrame 确保在下一帧执行
            if (frameIdRef.current) {
                cancelAnimationFrame(frameIdRef.current);
            }
            frameIdRef.current = requestAnimationFrame(() => {
                // 这里可以添加滚动时的性能优化逻辑
                optimizeScrollPerformance();
            });
        };
        const optimizeScrollPerformance = () => {
            // 暂时降低非关键动画的优先级
            const nonCriticalElements = document.querySelectorAll('[data-scroll]:not([data-scroll-critical])');
            nonCriticalElements.forEach((el) => {
                el.style.willChange = 'auto';
            });
        };
        // 添加滚动事件监听器（使用 passive 提高性能）
        window.addEventListener('scroll', handleScroll, { passive: true });
        // 添加触摸事件优化
        const handleTouchStart = () => {
            // 触摸开始时优化性能
            document.body.classList.add('touch-scrolling');
        };
        const handleTouchEnd = () => {
            // 触摸结束时恢复
            document.body.classList.remove('touch-scrolling');
        };
        window.addEventListener('touchstart', handleTouchStart, { passive: true });
        window.addEventListener('touchend', handleTouchEnd, { passive: true });
        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('touchstart', handleTouchStart);
            window.removeEventListener('touchend', handleTouchEnd);
            if (frameIdRef.current) {
                cancelAnimationFrame(frameIdRef.current);
            }
            // 清理优化状态
            document.body.classList.remove('touch-scrolling');
        };
    }, []);
    return null;
};
/**
 * 检测浏览器滚动性能并应用相应优化
 */
export const detectScrollPerformance = () => {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isLowPerformanceDevice = () => {
        // 简单的设备性能检测
        const memory = navigator.deviceMemory;
        const cores = navigator.hardwareConcurrency;
        return isMobile || memory < 4 || cores < 4;
    };
    return {
        isLowPerformance: isLowPerformanceDevice(),
        isMobile,
        shouldReduceAnimations: isLowPerformanceDevice() || isMobile
    };
};
