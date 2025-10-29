type SponsorCardProps = {
  name: string;
  tier: string;
};

const SponsorCard = ({ name, tier }: SponsorCardProps) => {
  return (
    <div className="flex h-28 flex-col items-center justify-center gap-2 rounded-md border border-border-main bg-bg-surface p-4 text-center">
      <p className="text-sm uppercase tracking-[0.2em] text-text-muted">{tier}</p>
      <p className="text-lg font-semibold text-text-head">{name}</p>
    </div>
  );
};

export default SponsorCard;
