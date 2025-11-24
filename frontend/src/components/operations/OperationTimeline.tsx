type Operation = {
  operation_id: number;
  field_id_fk: number;
  crop_id_fk: number;
  employee_id_fk: number;
  machinery_id_fk: number | null;
  sowing_date: string;
  harvest_date: string | null;
  yield_tonnes: string | null;
  notes: string | null;
};

type Props = {
  operations: Operation[];
};

export const OperationTimeline = ({ operations }: Props) => (
  <ol className="space-y-4">
    {operations.map((op) => (
      <li key={op.operation_id} className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
        <div className="flex items-center justify-between text-xs uppercase tracking-wide text-emerald-700">
          <span>Поле #{op.field_id_fk}</span>
          <span>Культура #{op.crop_id_fk}</span>
        </div>
        <p className="mt-2 text-sm text-slate-700">Відповідальний працівник #{op.employee_id_fk}</p>
        <p className="text-sm text-slate-700">Посів: {op.sowing_date}</p>
        <p className="text-sm text-slate-700">
          Збір: {op.harvest_date ?? 'ще не зібрано'} · Урожай: {op.yield_tonnes ?? '—'} т
        </p>
        {op.notes ? <p className="mt-2 text-sm text-slate-500">{op.notes}</p> : null}
      </li>
    ))}
    {!operations.length && <p className="text-center text-sm text-slate-500">Операцій поки немає</p>}
  </ol>
);

