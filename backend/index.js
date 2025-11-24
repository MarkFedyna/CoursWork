import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { supabase } from './supabaseClient.js';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4001;

const collections = [
  { path: '/fields', table: 'fields', primaryKey: 'field_id' },
  { path: '/crops', table: 'crops', primaryKey: 'crop_id' },
  { path: '/animals', table: 'animals', primaryKey: 'animal_id' },
  { path: '/employees', table: 'employees', primaryKey: 'employee_id' },
  { path: '/machinery', table: 'machinery', primaryKey: 'machinery_id' },
  { path: '/warehouse', table: 'warehouse', primaryKey: 'resource_id' },
  { path: '/field-operations', table: 'field_operations', primaryKey: 'operation_id' },
  { path: '/operation-resources', table: 'operation_resources', primaryKey: 'operation_resource_id' },
];

const handleError = (res, error) => {
  console.error(error);
  return res.status(500).json({ error: error.message });
};

collections.forEach(({ path, table, primaryKey }) => {
  app.get(path, async (_req, res) => {
    const { data, error } = await supabase.from(table).select('*').order('created_at', { ascending: false });
    if (error) return handleError(res, error);
    res.json(data);
  });

  app.post(path, async (req, res) => {
    const { data, error } = await supabase.from(table).insert(req.body).select().single();
    if (error) return handleError(res, error);
    res.status(201).json(data);
  });

  app.patch(`${path}/:${primaryKey}`, async (req, res) => {
    const recordId = req.params[primaryKey];
    const { data, error } = await supabase
      .from(table)
      .update(req.body)
      .eq(primaryKey, recordId)
      .select()
      .single();
    if (error) return handleError(res, error);
    res.json(data);
  });

  app.delete(`${path}/:${primaryKey}`, async (req, res) => {
    const recordId = req.params[primaryKey];
    const { error } = await supabase.from(table).delete().eq(primaryKey, recordId);
    if (error) return handleError(res, error);
    res.status(204).send();
  });
});

app.post('/admin/users', async (req, res) => {
  const { email, password, first_name, last_name, middle_name, phone_number, position, role_code } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Потрібні email та пароль' });
  }

  try {
    const { data: userData, error: userError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (userError) throw userError;

    const authUserId = userData.user?.id ?? null;

    const { data: employeeData, error: employeeError } = await supabase
      .from('employees')
      .insert({
        auth_user_id: authUserId,
        email,
        first_name,
        last_name,
        middle_name: middle_name ?? null,
        phone_number: phone_number ?? null,
        position,
        role_code,
        password: password,
      })
      .select()
      .single();

    if (employeeError) throw employeeError;

    res.status(201).json({ user: userData.user, employee: employeeData });
  } catch (error) {
    handleError(res, error);
  }
});

app.patch('/warehouse/:resourceId/quantity', async (req, res) => {
  const { delta } = req.body;
  const resourceId = req.params.resourceId;
  if (typeof delta !== 'number') {
    return res.status(400).json({ error: 'delta повинен бути числом' });
  }

  const { data, error } = await supabase.rpc('adjust_warehouse_quantity', {
    p_resource_id: Number(resourceId),
    p_delta: delta,
  });

  if (error) return handleError(res, error);
  res.json(data);
});

app.get('/dashboard/summary', async (_req, res) => {
  const queries = {
    fields: supabase.from('fields').select('field_id', { count: 'exact', head: true }),
    crops: supabase.from('crops').select('crop_id', { count: 'exact', head: true }),
    warehouse: supabase.from('warehouse').select('resource_id', { count: 'exact', head: true }),
    machinery: supabase.from('machinery').select('machinery_id,status'),
  };

  try {
    const [fieldsCount, cropsCount, warehouseData, machineryData] = await Promise.all([
      queries.fields,
      queries.crops,
      queries.warehouse,
      queries.machinery,
    ]);

    if (fieldsCount.error) throw fieldsCount.error;
    if (cropsCount.error) throw cropsCount.error;
    if (warehouseData.error) throw warehouseData.error;
    if (machineryData.error) throw machineryData.error;

    res.json({
      fields: fieldsCount.count ?? 0,
      crops: cropsCount.count ?? 0,
      warehouse_items: warehouseData.count ?? 0,
      machinery_status: machineryData.data?.reduce((acc, row) => {
        acc[row.status] = (acc[row.status] ?? 0) + 1;
        return acc;
      }, {}) ?? {},
    });
  } catch (error) {
    handleError(res, error);
  }
});

app.get('/analytics/yield-statistics', async (req, res) => {
  const { startDate, endDate, cropId } = req.query;
  
  try {
    let query = supabase
      .from('field_operations')
      .select(`
        operation_id,
        yield_tonnes,
        sowing_date,
        harvest_date,
        fields!inner(field_id, cadastral_number, area),
        crops!inner(crop_id, name, variety)
      `)
      .not('yield_tonnes', 'is', null)
      .not('harvest_date', 'is', null);

    if (startDate) {
      query = query.gte('harvest_date', startDate);
    }
    if (endDate) {
      query = query.lte('harvest_date', endDate);
    }
    if (cropId) {
      query = query.eq('crop_id_fk', cropId);
    }

    const { data, error } = await query;

    if (error) throw error;

    const totalYield = data?.reduce((sum, op) => sum + parseFloat(op.yield_tonnes || 0), 0) || 0;
    const totalArea = data?.reduce((sum, op) => sum + parseFloat(op.fields?.area || 0), 0) || 0;
    const averageYieldPerHectare = totalArea > 0 ? totalYield / totalArea : 0;
    const operationCount = data?.length || 0;

    const cropStats = {};
    data?.forEach((op) => {
      const cropName = op.crops?.name || 'Невідома';
      if (!cropStats[cropName]) {
        cropStats[cropName] = {
          totalYield: 0,
          totalArea: 0,
          count: 0,
        };
      }
      cropStats[cropName].totalYield += parseFloat(op.yield_tonnes || 0);
      cropStats[cropName].totalArea += parseFloat(op.fields?.area || 0);
      cropStats[cropName].count += 1;
    });

    Object.keys(cropStats).forEach((crop) => {
      const stats = cropStats[crop];
      stats.averageYieldPerHectare = stats.totalArea > 0 
        ? stats.totalYield / stats.totalArea 
        : 0;
    });

    const fieldStats = {};
    data?.forEach((op) => {
      const fieldId = op.fields?.field_id;
      const cadastral = op.fields?.cadastral_number || `Поле #${fieldId}`;
      if (!fieldStats[fieldId]) {
        fieldStats[fieldId] = {
          cadastralNumber: cadastral,
          totalYield: 0,
          totalArea: 0,
          operations: 0,
        };
      }
      fieldStats[fieldId].totalYield += parseFloat(op.yield_tonnes || 0);
      fieldStats[fieldId].totalArea += parseFloat(op.fields?.area || 0);
      fieldStats[fieldId].operations += 1;
    });

    const fieldRanking = Object.values(fieldStats)
      .map((field) => ({
        ...field,
        productivity: field.totalArea > 0 ? field.totalYield / field.totalArea : 0,
      }))
      .sort((a, b) => b.productivity - a.productivity);

    res.json({
      period: {
        startDate: startDate || null,
        endDate: endDate || null,
      },
      summary: {
        totalYield: parseFloat(totalYield.toFixed(2)),
        totalArea: parseFloat(totalArea.toFixed(2)),
        averageYieldPerHectare: parseFloat(averageYieldPerHectare.toFixed(2)),
        operationCount,
      },
      cropStatistics: cropStats,
      fieldRanking: fieldRanking.slice(0, 10),
    });
  } catch (error) {
    handleError(res, error);
  }
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Backend API запущено на порту ${PORT}`);
});

