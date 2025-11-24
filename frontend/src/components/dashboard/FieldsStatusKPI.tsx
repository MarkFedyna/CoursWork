type FieldOperation = {
  operation_id: number;
  sowing_date: string;
  harvest_date: string | null;
  fields: {
    cadastral_number: string;
    area: string;
  };
  crops: {
    name: string;
  };
};

interface FieldsStatusKPIProps {
  fields: FieldOperation[];
}

export function FieldsStatusKPI({ fields }: FieldsStatusKPIProps) {
  if (fields.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-2">
          Поточний стан полів
        </h2>
        <p className="text-slate-600">
          Всі поля мають завершені операції (є дата збору)
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <h2 className="text-xl font-semibold text-slate-900 mb-4">
        Поточний стан полів
      </h2>
      <p className="text-sm text-slate-600 mb-4">
        Поля без дати збору (урожай ще не зібрано):
      </p>
      <div className="space-y-3">
        {fields.map((field) => (
          <div
            key={field.operation_id}
            className="rounded-lg border border-slate-200 bg-slate-50 p-4"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="font-semibold text-slate-900 mb-1">
                  {field.crops.name}
                </div>
                <div className="text-sm text-slate-600 space-y-1">
                  <div>
                    <span className="font-medium">Кадастровий номер:</span>{" "}
                    {field.fields.cadastral_number}
                  </div>
                  <div>
                    <span className="font-medium">Площа (га):</span>{" "}
                    {parseFloat(field.fields.area).toFixed(2)} га
                  </div>
                  <div>
                    <span className="font-medium">Дата посіву:</span>{" "}
                    {new Date(field.sowing_date).toLocaleDateString("uk-UA")}
                  </div>
                </div>
              </div>
              <div className="ml-4">
                <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                  В обробці
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

