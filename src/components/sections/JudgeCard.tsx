type JudgeCardProps = {
  name: string;
  title: string;
  bio: string;
};

const JudgeCard = ({ name, title, bio }: JudgeCardProps) => {
  return (
    <article className="flex flex-col gap-3 rounded-md border border-border-main bg-bg-surface p-6 text-left">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-bg-secondary text-base font-semibold text-accent-purple">
          {name.slice(0, 1)}
        </span>
        <div>
          <p className="text-lg font-semibold text-text-head">{name}</p>
          <p className="text-sm text-text-muted">{title}</p>
        </div>
      </div>
      <p className="text-sm text-text-body line-clamp-4">{bio}</p>
    </article>
  );
};

export default JudgeCard;
