import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
const getTimeLeft = (target) => {
    const now = new Date();
    const diff = target.getTime() - now.getTime();
    if (diff <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    return { days, hours, minutes, seconds };
};
const CountdownTimer = ({ targetDate }) => {
    const target = useMemo(() => new Date(targetDate), [targetDate]);
    const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(target));
    useEffect(() => {
        const interval = window.setInterval(() => {
            setTimeLeft(getTimeLeft(target));
        }, 1000);
        return () => window.clearInterval(interval);
    }, [target]);
    return (_jsx("div", { className: "inline-flex gap-6 rounded-xl bg-[#1f1f1f] px-6 py-6", children: [
            { label: "Hours", value: timeLeft.hours },
            { label: "Minutes", value: timeLeft.minutes },
            { label: "Seconds", value: timeLeft.seconds }
        ].map((item) => (_jsxs("div", { className: "flex flex-col items-center", children: [_jsx("p", { className: "font-['Open_Sans'] text-[32px] font-normal leading-[32px] tracking-[0.32px] text-white", children: item.value.toString().padStart(2, "0") }), _jsx("p", { className: "font-['Open_Sans'] text-[11px] font-normal leading-normal text-white", children: item.label })] }, item.label))) }));
};
export default CountdownTimer;
