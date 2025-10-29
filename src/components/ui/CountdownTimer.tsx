import { useEffect, useMemo, useState } from "react";

type CountdownTimerProps = {
  targetDate: string;
};

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
};

const getTimeLeft = (target: Date): TimeLeft => {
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

const CountdownTimer = ({ targetDate }: CountdownTimerProps) => {
  const target = useMemo(() => new Date(targetDate), [targetDate]);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => getTimeLeft(target));

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeLeft(getTimeLeft(target));
    }, 60_000);

    return () => window.clearInterval(interval);
  }, [target]);

  return (
    <div className="flex w-full max-w-lg justify-center gap-6 rounded-lg border border-border-main bg-bg-surface px-6 py-4 shadow-subtle">
      {([
        { label: "天", value: timeLeft.days },
        { label: "小时", value: timeLeft.hours },
        { label: "分钟", value: timeLeft.minutes }
      ] as const).map((item) => (
        <div key={item.label} className="text-center">
          <p className="text-4xl font-semibold text-text-head sm:text-5xl">
            {item.value.toString().padStart(2, "0")}
          </p>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-text-muted">
            {item.label}
          </p>
        </div>
      ))}
    </div>
  );
};

export default CountdownTimer;
