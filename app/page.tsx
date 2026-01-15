import { MetricsCards } from "@/components/Dashboard/MetricsCards";
import { LowStockList } from "@/components/Dashboard/LowStockList";
import { MovementCalendar } from "@/components/Dashboard/MovementCalendar";
import { TopSellingList } from "@/components/Dashboard/TopSellingList";
import { supabase } from "@/lib/supabase";

// Force dynamic to ensure data is fresh
export const dynamic = 'force-dynamic';

async function getDashboardData() {
  try {
    if (!supabase) {
      console.warn("Supabase not configured, using mock data");
      return { products: [], lowStock: [] };
    }

    // Attempt to fetch data if connection works
    const { data: products, error: prodError } = await supabase
      .from('productos')
      .select('*');

    // If error or no URL, return default placeholders is handled in components
    if (prodError) {
      console.error("Supabase Error:", prodError);
      return { products: [], lowStock: [] };
    }

    const lowStock = products?.filter(p => (p.stock_actual || 0) < 5) || [];
    const totalStock = products?.reduce((acc, p) => acc + (p.stock_actual || 0), 0) || 0;

    const { data: movements } = await supabase
      .from('movimientos')
      .select('id, fecha, tipo, cantidad, producto:productos(id, nombre)')
      .order('fecha', { ascending: false });

    return {
      products,
      lowStock,
      totalStock,
      movements: movements || []
    };

  } catch (e) {
    console.error("Connection Error:", e);
    return null;
  }
}

export default async function Dashboard() {
  const data = await getDashboardData();
  const movements = data?.movements || [];

  // Calculate Top Selling Product
  const salesMap = new Map<number, { name: string, count: number }>();

  // Filter for outflows (salida/egreso)
  const outflows = movements?.filter((m: any) => m.tipo === 'salida' || m.tipo === 'egreso') || [];

  outflows.forEach((m: any) => {
    const prodId = m.producto?.id;
    const prodName = m.producto?.nombre || 'Desconocido';

    if (prodId) {
      const current = salesMap.get(prodId) || { name: prodName, count: 0 };
      salesMap.set(prodId, { name: prodName, count: current.count + (m.cantidad || 0) });
    }
  });

  // Sort by quantity desc and take top 5
  let topSellingList: { id: number, name: string, count: number }[] = [];
  if (salesMap.size > 0) {
    const sorted = [...salesMap.values()].sort((a, b) => b.count - a.count);
    // mapped back to array including id?? Wait, map keys are IDs.
    // Let's refactor sort:
    const entries = [...salesMap.entries()].sort((a, b) => b[1].count - a[1].count);
    topSellingList = entries.slice(0, 5).map(([id, val]) => ({ id, name: val.name, count: val.count }));
  }

  // Prepare stats
  const stats = data ? {
    totalStock: data.totalStock,
    totalMovements: outflows.length, // total transactions
    lowStock: data.lowStock.length
  } : undefined;

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-white">Dashboard</h2>
      </div>

      <MetricsCards stats={stats} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MovementCalendar movements={movements} className="col-span-1 md:col-span-2" />
        <TopSellingList products={topSellingList} />
        <LowStockList products={data?.lowStock} />
      </div>
    </div>
  );
}
