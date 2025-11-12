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
    <div className={cn("relative", className)}>
      <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-8 md:gap-10">
        {steps.map((step, index) => {
          return (
            <li key={step.title} className="relative flex flex-col">
              {/* 步骤编号 - 放在卡片上方，与卡片顶部对齐 */}
              <div className="flex justify-center mb-4">
                <div className="bg-accent-purple text-white text-sm font-bold rounded-full h-10 w-10 flex items-center justify-center border-4 border-white shadow-lg z-10">
                  {index + 1}
                </div>
              </div>
              
              {/* 内容卡片 - 统一高度，无交错效果 */}
              <div className="bg-bg-surface border border-border-main rounded-lg p-6 shadow-subtle transition-all duration-300 hover:shadow-md flex-1 min-h-[180px] flex flex-col">
                <p className="text-xs font-medium uppercase tracking-[0.15em] text-text-muted mb-3">
                  {step.date}
                </p>
                <h3 className="text-lg font-semibold text-text-head mb-3">
                  {step.title}
                </h3>
                {step.description && (
                  <p className="text-sm text-text-body leading-relaxed flex-1">
                    {step.description}
                  </p>
                )}
              </div>
              
              {/* 时间轴连接线（非最后一个步骤） */}
              {index < steps.length - 1 && (
                <div className="absolute top-5 left-full transform -translate-x-1/2 w-full h-px bg-border-main hidden md:block" />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default Timeline;