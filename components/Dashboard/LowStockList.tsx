import { AlertTriangle } from "lucide-react";

export function LowStockList({ products }: { products?: any[] }) {
  // Mock data fallback
  const items = products || [
    { id: 1, nombre: "Laptop HP 15'", stock_actual: 2 },
    { id: 2, nombre: "Mouse Logitech", stock_actual: 1 },
    { id: 3, nombre: "Cable HDMI", stock_actual: 4 },
  ];

  return (
    <div className="bg-[#1e293b] col-span-1 md:col-span-1 rounded-xl border border-slate-700 shadow-lg flex flex-col">
       <div className="p-6 pb-2">
            <h3 className="font-semibold text-lg text-white flex items-center">
                <AlertTriangle className="mr-2 h-5 w-5 text-amber-500" />
                Alerta de Stock Bajo
            </h3>
            <p className="text-sm text-slate-400">Menos de 5 unidades disponibles</p>
       </div>
       <div className="p-6 pt-2 flex-1 relative">
            <div className="space-y-4">
                {items.length === 0 ? (
                    <p className="text-sm text-slate-500">No hay alertas.</p>
                ) : (
                    items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between border-b border-slate-700/50 pb-2 last:border-0 last:pb-0">
                            <div>
                                <p className="text-sm font-medium text-slate-200">{item.nombre}</p>
                                <p className="text-xs text-slate-500">ID: {item.id}</p>
                            </div>
                            <div className="flex items-center">
                                <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-500">
                                    {item.stock_actual} un.
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>
       </div>
    </div>
  );
}
