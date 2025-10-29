type NewsCardProps = {
  title: string;
  summary: string;
  publishDate: string;
};

const NewsCard = ({ title, summary, publishDate }: NewsCardProps) => {
  return (
    <article className="flex h-full flex-col gap-3 rounded-md border border-border-main bg-bg-surface p-6 transition-transform duration-150 hover:-translate-y-1">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-text-muted">
        {publishDate}
      </p>
      <h3 className="text-lg font-semibold text-text-head">{title}</h3>
      <p className="text-sm text-text-body line-clamp-3">{summary}</p>
    </article>
  );
};

export default NewsCard;
