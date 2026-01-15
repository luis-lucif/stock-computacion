"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { ArrowRightLeft, ArrowDownCircle, ArrowUpCircle, User, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

export const dynamic = 'force-dynamic';

interface Movement {
    id: number;
    fecha: string;
    tipo: 'ingreso' | 'salida' | 'egreso';
    cantidad: number;
    produto: {
        nombre: string;
        marca: string;
        categoria: string;
    };
    motivo?: string;
    usuario?: string;
}

export default function MovementsPage() {
    const [movements, setMovements] = useState<Movement[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchMovements() {
            if (!supabase) return;

            // Try fetching with new columns
            const { data, error } = await supabase
                .from('movimientos')
                .select(`
                    id, 
                    fecha, 
                    tipo, 
                    cantidad, 
                    motivo, 
                    usuario,
                    producto:productos(nombre, marca, categoria)
                `)
                .order('fecha', { ascending: false });

            if (error) {
                console.warn("Could not fetch full details, retrying with basic fields...", error);

                // Fallback: Fetch without motivo/usuario if columns don't exist
                const { data: fallbackData, error: fallbackError } = await supabase
                    .from('movimientos')
                    .select(`
                        id, 
                        fecha, 
                        tipo, 
                        cantidad, 
                        producto:productos(nombre, categoria)
                    `)
                    .order('fecha', { ascending: false });

                if (fallbackError) {
                    console.error("Critical error fetching movements:", fallbackError);
                } else {
                    const mappedData: Movement[] = (fallbackData || []).map((m: any) => {
                        const prod = Array.isArray(m.producto) ? m.producto[0] : m.producto;
                        return {
                            id: m.id,
                            fecha: m.fecha,
                            tipo: m.tipo,
                            cantidad: m.cantidad,
                            producto: {
                                nombre: prod?.nombre || 'Desconocido',
                                marca: prod?.marca || '',
                                categoria: prod?.categoria || ''
                            },
                            motivo: undefined,
                            usuario: undefined
                        };
                    });
                    setMovements(mappedData);
                    // Silent fallback
                }
            } else {
                setMovements(data || []);
            }
            setLoading(false);
        }

        fetchMovements();
    }, []);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
                        <ArrowRightLeft className="h-8 w-8 text-pink-600" />
                        Historial de Movimientos
                    </h2>
                    <p className="text-slate-400 mt-2">Registro completo de ingresos y salidas.</p>
                </div>
                <div className="px-4 py-2 bg-slate-800 rounded-lg border border-slate-700 text-slate-300 text-sm flex items-center gap-2">
                    <User className="h-4 w-4" />
                </div>
            </div>

            <div className="bg-[#1e293b] rounded-xl border border-slate-700 shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-300">
                        <thead className="bg-slate-900/50 text-slate-100 uppercase text-xs font-bold border-b border-slate-700">
                            <tr>
                                <th className="px-6 py-4">Fecha</th>
                                <th className="px-6 py-4">Tipo</th>
                                <th className="px-6 py-4">Producto</th>
                                <th className="px-6 py-4">Marca</th>
                                <th className="px-6 py-4">Cantidad</th>
                                <th className="px-6 py-4">Detalle / Motivo</th>
                                <th className="px-6 py-4">Usuario</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700/50">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                                        Cargando movimientos...
                                    </td>
                                </tr>
                            ) : movements.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                                        No hay movimientos registrados.
                                    </td>
                                </tr>
                            ) : (
                                movements.map((m) => (
                                    <tr key={m.id} className="hover:bg-slate-700/20 transition">
                                        <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-400">
                                            {formatDate(m.fecha)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={cn(
                                                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold",
                                                m.tipo === 'ingreso'
                                                    ? "bg-cyan-500/10 text-cyan-500 border border-cyan-500/20"
                                                    : "bg-violet-500/10 text-violet-500 border border-violet-500/20"
                                            )}>
                                                {m.tipo === 'ingreso' ? (
                                                    <ArrowDownCircle className="h-3 w-3" />
                                                ) : (
                                                    <ArrowUpCircle className="h-3 w-3" />
                                                )}
                                                {m.tipo.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-white font-medium">{m.producto?.nombre || 'Producto eliminado'}</span>
                                                <span className="text-slate-500 text-xs">{m.producto?.categoria}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-400">
                                            {m.producto?.marca || '-'}
                                        </td>
                                        <td className="px-6 py-4 font-bold text-white">
                                            {m.cantidad}
                                        </td>
                                        <td className="px-6 py-4 text-slate-300">
                                            <div className="flex items-center gap-2">
                                                {m.motivo ? (
                                                    <span>{m.motivo}</span>
                                                ) : (
                                                    <span className="text-slate-600 italic">--</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-slate-400">
                                                <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center">
                                                    <User className="h-3 w-3" />
                                                </div>
                                                <span className="text-xs">{m.usuario || 'Sistema'}</span>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
