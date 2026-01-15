"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { MinusCircle } from "lucide-react";

export default function SalidaPage() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    producto_id: "",
    cantidad: "",
    motivo: ""
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (supabase) {
        supabase.from('productos').select('id, nombre, stock').then(({ data }) => {
            if (data) setProducts(data);
        });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
        if (!supabase) throw new Error("No connected");

        // Register Movement (Trigger should handle stock deduction)
        const { error } = await supabase.from('movimientos').insert({
            producto_id: parseInt(formData.producto_id),
            tipo: 'egreso',
            cantidad: parseInt(formData.cantidad),
            fecha: new Date().toISOString()
        });

        if (error) throw error;

        router.push('/productos');
        router.refresh();

    } catch (error) {
        console.error(error);
        alert("Error al registrar salida");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-8">
        <div>
            <h2 className="text-3xl font-bold text-white flex items-center">
                <MinusCircle className="mr-3 h-8 w-8 text-violet-500" />
                Registrar Salida
            </h2>
            <p className="text-slate-400 mt-2">Registra ventas o retiro de mercadería.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-[#1e293b] p-8 rounded-xl border border-slate-700 space-y-6">
            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Producto</label>
                <select 
                    required
                    className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-violet-500 outline-none"
                    value={formData.producto_id}
                    onChange={e => setFormData({...formData, producto_id: e.target.value})}
                >
                    <option value="">Seleccionar...</option>
                    {products.map(p => (
                        <option key={p.id} value={p.id}>{p.nombre} (Stock: {p.stock})</option>
                    ))}
                </select>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Cantidad</label>
                <input 
                    type="number"
                    required
                    min="1"
                    className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-violet-500 outline-none"
                    value={formData.cantidad}
                    onChange={e => setFormData({...formData, cantidad: e.target.value})}
                />
            </div>
            
            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Motivo / Cliente</label>
                <input 
                    className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-violet-500 outline-none"
                    value={formData.motivo}
                    onChange={e => setFormData({...formData, motivo: e.target.value})}
                    placeholder="Venta mostrador, Defectuoso..."
                />
            </div>

            <div className="pt-4">
                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-bold py-3 rounded-lg transition shadow-lg disabled:opacity-50"
                >
                    {loading ? "Procesando..." : "Confirmar Salida"}
                </button>
            </div>
        </form>
    </div>
  );
}
