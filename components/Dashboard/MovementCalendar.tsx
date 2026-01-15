"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// Mock calendar logic
const days = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

export function MovementCalendar({ movements = [], className }: { movements?: any[], className?: string }) {
    const [currentDate, setCurrentDate] = useState(new Date());

    // Simplify: Just show current month static for demo/MVP
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

    const calendarDays = [];
    for (let i = 0; i < firstDay; i++) {
        calendarDays.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
        calendarDays.push(i);
    }

    // State for interaction
    const [selectedDate, setSelectedDate] = useState<number | null>(null);

    // Process movements into events map
    const events: Record<number, string> = {};
    const dailyDetails: Record<number, { ingresos: string[], egresos: string[] }> = {};

    if (movements) {
        movements.forEach(m => {
            const date = new Date(m.fecha);
            // Only process for current month/year view to be precise, but simple for now:
            if (date.getMonth() === currentDate.getMonth() && date.getFullYear() === currentDate.getFullYear()) {
                const day = date.getDate();

                if (!dailyDetails[day]) dailyDetails[day] = { ingresos: [], egresos: [] };

                const productName = m.producto?.nombre || "Producto desconocido";
                if (m.tipo === 'ingreso') {
                    events[day] = 'restock'; // Priority color maybe?
                    dailyDetails[day].ingresos.push(`${m.cantidad}x ${productName}`);
                } else {
                    if (events[day] !== 'restock') events[day] = 'high_sales';
                    dailyDetails[day].egresos.push(`${m.cantidad}x ${productName}`);
                }
            }
        });
    }

    const selectedDetails = selectedDate ? (dailyDetails[selectedDate] || { ingresos: [], egresos: [] }) : null;

    return (
        <div className={cn("bg-[#1e293b] rounded-xl border border-slate-700 shadow-lg p-4 flex flex-col", className)}>
            <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-base text-white">Calendario de Movimientos</h3>
                <div className="flex items-center space-x-2">
                    <button type="button" className="p-1 hover:bg-slate-700 rounded text-slate-400"><ChevronLeft className="h-3 w-3" /></button>
                    <span className="text-xs font-medium text-slate-200">
                        {currentDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
                    </span>
                    <button type="button" className="p-1 hover:bg-slate-700 rounded text-slate-400"><ChevronRight className="h-3 w-3" /></button>
                </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center mb-2">
                {days.map(day => (
                    <div key={day} className="text-xs font-medium text-slate-500 py-1">
                        {day}
                    </div>
                ))}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
                {calendarDays.map((date, idx) => (
                    <div
                        key={idx}
                        onClick={() => date && setSelectedDate(date)}
                        className={cn(
                            "relative py-3 rounded-lg text-sm transition-colors border border-transparent",
                            date ? "hover:bg-slate-700/50 text-slate-300 font-medium cursor-pointer" : "",
                            selectedDate === date ? "border-slate-500 bg-slate-700/30" : "",
                            (date && events[date]) === 'restock' ? "bg-cyan-500/10 text-cyan-500" :
                                (date && events[date]) === 'high_sales' ? "bg-violet-500/10 text-violet-500" :
                                    ""
                        )}>
                        {date}
                        {(date && events[date]) && (
                            <div className={cn(
                                "absolute bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full",
                                events[date] === 'restock' ? "bg-cyan-500" : "bg-violet-500"
                            )} />
                        )}
                    </div>
                ))}
            </div>

            {/* Detail Section */}
            <div className="mt-6 border-t border-slate-700 pt-4 flex-1">
                {selectedDate ? (
                    <div className="animate-in fade-in slide-in-from-top-1 duration-200">
                        <h4 className="text-sm font-medium text-slate-200 mb-3">
                            Detalle del día {selectedDate}:
                        </h4>
                        <div className="space-y-3">
                            {selectedDetails?.ingresos.length ? (
                                <div>
                                    <div className="text-xs text-cyan-500 flex items-center mb-1"><div className="w-1.5 h-1.5 rounded-full bg-cyan-500 mr-2" /> Ingresos</div>
                                    <ul className="text-xs text-slate-400 pl-4 space-y-1">
                                        {selectedDetails.ingresos.map((item, i) => <li key={i}>{item}</li>)}
                                    </ul>
                                </div>
                            ) : null}
                            {selectedDetails?.egresos.length ? (
                                <div>
                                    <div className="text-xs text-violet-500 flex items-center mb-1"><div className="w-1.5 h-1.5 rounded-full bg-violet-500 mr-2" /> Egresos</div>
                                    <ul className="text-xs text-slate-400 pl-4 space-y-1">
                                        {selectedDetails.egresos.map((item, i) => <li key={i}>{item}</li>)}
                                    </ul>
                                </div>
                            ) : null}
                            {!selectedDetails?.ingresos.length && !selectedDetails?.egresos.length && (
                                <p className="text-xs text-slate-500 italic">No hubo movimientos registrados.</p>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full min-h-[100px] text-xs text-slate-500 italic">
                        Selecciona un día para ver detalles.
                    </div>
                )}
            </div>

            <div className="mt-4 flex items-center gap-4 text-xs text-slate-400">
                <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-cyan-500 mr-2" /> Ingresos</div>
                <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-violet-500 mr-2" /> Egresos</div>
            </div>
        </div>
    );
}
