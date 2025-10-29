import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
const getTimeLeft = (target) => {
    const now = new Date();
    const diff = target.getTime() - now.getTime();
    if (diff <= 0) {
        return { days: 0, hours: 0, minutes: 0 };
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    return { days, hours, minutes };
};
const CountdownTimer = ({ targetDate }) => {
    const target = useMemo(() => new Date(targetDate), [targetDate]);
    const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(target));
    useEffect(() => {
        const interval = window.setInterval(() => {
            setTimeLeft(getTimeLeft(target));
        }, 60000);
        return () => window.clearInterval(interval);
    }, [target]);
    return (_jsx("div", { className: "flex w-full max-w-lg justify-center gap-6 rounded-lg border border-border-main bg-bg-surface px-6 py-4 shadow-subtle", children: [
            { label: "天", value: timeLeft.days },
            { label: "小时", value: timeLeft.hours },
            { label: "分钟", value: timeLeft.minutes }
        ].map((item) => (_jsxs("div", { className: "text-center", children: [_jsx("p", { className: "text-4xl font-semibold text-text-head sm:text-5xl", children: item.value.toString().padStart(2, "0") }), _jsx("p", { className: "mt-1 text-xs uppercase tracking-[0.2em] text-text-muted", children: item.label })] }, item.label))) }));
};
export default CountdownTimer;
