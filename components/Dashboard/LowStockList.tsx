import { AlertTriangle } from "lucide-react";
import Link from "next/link";

export function LowStockList({ products }: { products?: any[] }) {
    // Mock data fallback
    const items = products || [
        { id: 1, nombre: "Laptop HP 15'", stock_actual: 2 },
        { id: 2, nombre: "Mouse Logitech", stock_actual: 1 },
        { id: 3, nombre: "Cable HDMI", stock_actual: 4 },
    ];

    return (
        <div className="bg-[#1e293b] col-span-1 md:col-span-1 rounded-xl border border-slate-700 shadow-lg flex flex-col">
            <div className="p-4 pb-2">
                <h3 className="font-semibold text-base text-white flex items-center">
                    <AlertTriangle className="mr-2 h-4 w-4 text-amber-500" />
                    Alerta de Stock Bajo
                </h3>
            </div>
            <div className="p-4 pt-2 flex-1 relative">
                <div className="space-y-3">
                    {items.length === 0 ? (
                        <p className="text-xs text-slate-500">No hay alertas.</p>
                    ) : (
                        items.map((item) => (
                            <Link
                                href={`/productos/ingreso?productId=${item.id}`}
                                key={item.id}
                                className="flex items-center justify-between border-b border-slate-700/50 pb-2 last:border-0 last:pb-0 hover:bg-slate-700/20 transition -mx-2 px-2 rounded group"
                            >
                                <div className="overflow-hidden">
                                    <p className="text-sm font-medium text-slate-200 group-hover:text-cyan-400 group-hover:underline truncate sm:text-clip sm:whitespace-normal sm:overflow-visible">
                                        {item.nombre}
                                    </p>
                                </div>
                                <div className="flex items-center flex-shrink-0 ml-2">
                                    <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-500">
                                        {item.stock_actual} un.
                                    </span>
                                </div>
                            </Link>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
