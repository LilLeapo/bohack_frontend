import cn from "../../utils/cn";

type TimelineStep = {
  title: string;
  date: string;
  description?: string;
};

type TimelineProps = {
  steps: TimelineStep[];
  className?: string;
};

const Timeline = ({ steps, className }: TimelineProps) => {
  return (
    <ol
      className={cn(
        "relative flex flex-col gap-8 border-l border-border-main pl-8",
        className
      )}
    >
      {steps.map((step, index) => (
        <li key={step.title} className="relative">
          <span className="absolute -left-[41px] top-1 flex h-4 w-4 items-center justify-center">
            <span className="h-4 w-4 rounded-full border-2 border-accent-purple bg-accent-purple/20" />
          </span>
          <p className="text-xs font-medium uppercase tracking-[0.15em] text-text-muted">
            {step.date}
          </p>
          <h3 className="mt-2 text-lg font-semibold text-text-head">
            {step.title}
          </h3>
          {step.description && (
            <p className="mt-2 text-sm text-text-body leading-relaxed">
              {step.description}
            </p>
          )}
          {index !== steps.length - 1 && (
            <span className="absolute -left-[34px] top-6 h-[calc(100%+1rem)] w-px bg-border-main" />
          )}
        </li>
      ))}
    </ol>
  );
};

export default Timeline;
