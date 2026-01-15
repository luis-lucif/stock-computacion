'use client';

import { Trophy } from "lucide-react";
import Link from "next/link";

interface TopProduct {
    id: number;
    name: string;
    count: number;
    image_url?: string;
}

export function TopSellingList({ products }: { products: TopProduct[] }) {
    return (
        <div className="bg-[#1e293b] rounded-xl border border-slate-700 shadow-lg flex flex-col h-full">
            <div className="p-4 border-b border-slate-700">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-yellow-500" />
                    Más Vendidos
                </h3>
            </div>
            <div className="p-0 flex-1 overflow-auto">
                {products.length === 0 ? (
                    <div className="p-4 text-center text-slate-500 text-xs">
                        No hay datos de ventas aún.
                    </div>
                ) : (
                    <div className="divide-y divide-slate-700/50">
                        {products.map((product, index) => (
                            <div key={product.id} className="relative group p-3 hover:bg-slate-700/20 transition flex items-center justify-between">
                                {/* Invisible detailed click area */}
                                <Link
                                    href={`/productos/ingreso?productId=${product.id}`}
                                    className="absolute inset-0 z-10"
                                    aria-label={`Ver detalles de ${product.name}`}
                                />

                                <div className="flex items-center gap-3 overflow-hidden relative z-0 pointer-events-none w-full">
                                    <div className={`
                                        flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full font-bold text-xs
                                        ${index === 0 ? 'bg-yellow-500/20 text-yellow-500' :
                                            index === 1 ? 'bg-slate-300/20 text-slate-300' :
                                                index === 2 ? 'bg-amber-700/20 text-amber-600' :
                                                    'bg-slate-800 text-slate-500'}
                                    `}>
                                        {index + 1}
                                    </div>
                                    <span className="text-slate-200 font-medium text-sm group-hover:text-cyan-400 group-hover:underline break-words min-w-0 pr-2">
                                        {product.name}
                                    </span>
                                </div>

                                <div className="flex-shrink-0 text-right relative z-0 pointer-events-none">
                                    <span className="block text-white font-bold text-sm">{product.count}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
