type SummaryCardProps = {
  label: string;
  value: string | number;
  helper?: string;
};

export const SummaryCard = ({ label, value, helper }: SummaryCardProps) => (
  <div className="rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm backdrop-blur">
    <p className="text-sm text-slate-500">{label}</p>
    <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
    {helper ? <p className="text-xs text-slate-400">{helper}</p> : null}
  </div>
);

