"use client";

import { useRef } from "react";
import { TableCrud } from "@/components/crud/TableCrud";
import { WarehouseAdjustQuantity } from "@/components/warehouse/WarehouseAdjustQuantity";
import { Database } from "@/types/database.types";

type WarehouseRow = Database["public"]["Tables"]["warehouse"]["Row"];

interface WarehousePageClientProps {
  initialData: WarehouseRow[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

export function WarehousePageClient({
  initialData,
  canCreate,
  canUpdate,
  canDelete,
}: WarehousePageClientProps) {
  const refreshTableRef = useRef<(() => Promise<void>) | null>(null);

  const handleQuantityUpdated = () => {
    if (refreshTableRef.current) {
      refreshTableRef.current();
    }
  };

  return (
    <>
      <div className="mb-6">
        <WarehouseAdjustQuantity onQuantityUpdated={handleQuantityUpdated} />
      </div>

      <TableCrud
        tableName="warehouse"
        columns={[
          { key: "resource_id", label: "ID", readonly: true },
          { key: "resource_name", label: "Назва ресурсу", type: "text" },
          { key: "unit_of_measure", label: "Одиниця виміру", type: "text" },
          { key: "quantity", label: "Кількість", type: "number" },
        ]}
        initialData={initialData}
        primaryKey="resource_id"
        canCreate={canCreate}
        canUpdate={canUpdate}
        canDelete={canDelete}
        onRefreshRequested={(refreshFn) => {
          refreshTableRef.current = refreshFn;
        }}
      />
    </>
  );
}

