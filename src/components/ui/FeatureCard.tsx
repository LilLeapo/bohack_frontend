import type { LucideIcon } from "lucide-react";
import cn from "../../utils/cn";

type FeatureCardProps = {
  icon?: LucideIcon;
  title?: string;
  description: string;
  className?: string;
};

const FeatureCard = ({
  icon: Icon,
  title,
  description,
  className
}: FeatureCardProps) => {
  return (
    <article
      className={cn(
        "flex h-full flex-col gap-4 rounded-lg border border-border-main bg-bg-surface p-6 shadow-sm",
        className
      )}
    >
      <div className="flex items-start justify-between">
        {title && <h3 className="text-xl font-semibold text-text-head">{title}</h3>}
        {Icon && (
          <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-bg-secondary text-accent-purple">
            <Icon className="h-6 w-6" aria-hidden />
          </span>
        )}
      </div>
      
      <p className="text-base text-text-body leading-relaxed">{description}</p>
    </article>
  );
};

export default FeatureCard;
