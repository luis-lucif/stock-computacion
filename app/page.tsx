import { MetricsCards } from "@/components/Dashboard/MetricsCards";
import { LowStockList } from "@/components/Dashboard/LowStockList";
import { MovementCalendar } from "@/components/Dashboard/MovementCalendar";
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
        .select('id, fecha, tipo, cantidad, producto:productos(nombre)')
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

  // Prepare stats
  const stats = data ? {
      totalStock: data.totalStock,
      sales: 120, // Mock sales for now as sales table wasn't specified detailed schema
      lowStock: data.lowStock.length
  } : undefined;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-white">Dashboard</h2>
      </div>
      
      <MetricsCards stats={stats} />
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <MovementCalendar movements={movements} />
        <LowStockList products={data?.lowStock} />
      </div>
    </div>
  );
}
