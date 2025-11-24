type StockRow = {
  resource_id: number;
  resource_name: string;
  unit_of_measure: string;
  quantity: string | number;
};

type Props = {
  data: StockRow[];
};

export const StockTable = ({ data }: Props) => (
  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <table className="min-w-full divide-y divide-slate-200 text-sm">
      <thead className="bg-slate-50 text-left font-semibold text-slate-600">
        <tr>
          <th className="px-4 py-3">Назва</th>
          <th className="px-4 py-3">Одиниця</th>
          <th className="px-4 py-3 text-right">Кількість</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100 bg-white/60">
        {data.map((item) => (
          <tr key={item.resource_id}>
            <td className="px-4 py-3 font-medium text-slate-900">{item.resource_name}</td>
            <td className="px-4 py-3 text-slate-600">{item.unit_of_measure}</td>
            <td className="px-4 py-3 text-right tabular-nums text-slate-900">{Number(item.quantity).toFixed(2)}</td>
          </tr>
        ))}
        {!data.length && (
          <tr>
            <td colSpan={3} className="px-4 py-4 text-center text-slate-500">
              Дані відсутні
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
);

