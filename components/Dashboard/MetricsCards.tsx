// Removed unused import
import { Package, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

// Placeholder Card component to avoid installing shadcn ui cli just for this
// In a real scenario I'd use the CLI, but for speed manually creating simple wrappers
function DashboardCard({ title, value, icon: Icon, description, trend, color }: any) {
  return (
    <div className="bg-[#1e293b] rounded-xl p-6 border border-slate-700 shadow-lg">
      <div className="flex items-center justify-between space-y-0 pb-2">
        <h3 className="tracking-tight text-sm font-medium text-slate-200">{title}</h3>
        <Icon className={cn("h-4 w-4", color)} />
      </div>
      <div>
        <div className="text-2xl font-bold text-white">{value}</div>
        <p className="text-xs text-slate-400 mt-1">{description}</p>
      </div>
    </div>
  );
}

export function MetricsCards({ stats }: { stats?: any }) {
    // Default mock data if no stats provided
    // In real flow, stats are calculated in Parent (Page.tsx) passed down. 
    // But Page.tsx currently passes raw arrays. We calculate here or there.
    // Let's assume stats object is what we get.
    
  const data = stats || {
    totalStock: 0,
    sales: 45 // Mock
  };
  
  // Calculate if array passed
  if (Array.isArray(stats)) {
      // If stats is array of products
      const total = stats.reduce((acc, curr) => acc + (curr.stock_actual || 0), 0);
      data.totalStock = total;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <DashboardCard
        title="Stock Total"
        value={data.totalStock}
        icon={Package}
        description="+20.1% from last month"
        color="text-cyan-500"
      />
      <DashboardCard
        title="Ventas del Mes"
        value={data.sales}
        icon={TrendingUp}
        description="+15% from last month"
        color="text-violet-500"
      />
       {/* Add more metrics if needed */}
    </div>
  );
}
