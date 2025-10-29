import { useEffect, useMemo, useState } from "react";

type CountdownTimerProps = {
  targetDate: string;
};

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

const getTimeLeft = (target: Date): TimeLeft => {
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

const CountdownTimer = ({ targetDate }: CountdownTimerProps) => {
  const target = useMemo(() => new Date(targetDate), [targetDate]);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => getTimeLeft(target));

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeLeft(getTimeLeft(target));
    }, 1_000);

    return () => window.clearInterval(interval);
  }, [target]);

  return (
    <div className="inline-flex gap-6 rounded-xl bg-[#1f1f1f] px-6 py-6">
      {([
        { label: "Hours", value: timeLeft.hours },
        { label: "Minutes", value: timeLeft.minutes },
        { label: "Seconds", value: timeLeft.seconds }
      ] as const).map((item) => (
        <div key={item.label} className="flex flex-col items-center">
          <p className="font-['Open_Sans'] text-[32px] font-normal leading-[32px] tracking-[0.32px] text-white">
            {item.value.toString().padStart(2, "0")}
          </p>
          <p className="font-['Open_Sans'] text-[11px] font-normal leading-normal text-white">
            {item.label}
          </p>
        </div>
      ))}
    </div>
  );
};

export default CountdownTimer;
