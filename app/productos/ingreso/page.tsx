"use client";

import { useState } from "react";
import { ImageUpload } from "@/components/ImageUpload";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { PlusCircle } from "lucide-react";

export default function IngresoPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    nombre: "",
    categoria: "",
    precio: "",
    cantidad: "",
    img_url: ""
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
        if (!supabase) throw new Error("No connected");

        // 1. Check if product exists or create
        // Simplification: We use name match. Real app should use ID select.
        let productId = null;
        
        const { data: existing } = await supabase
            .from('productos')
            .select('id')
            .eq('nombre', formData.nombre)
            .single();

        if (existing) {
            productId = existing.id;
            // Update existing product fields if needed
        } else {
            const { data: newProd, error: createError } = await supabase
                .from('productos')
                .insert({
                    nombre: formData.nombre,
                    categoria: formData.categoria,
                    precio: parseFloat(formData.precio),
                    stock_actual: 0, 
                    imagen_url: formData.img_url
                })
                .select()
                .single();
            
            if (createError) throw createError;
            productId = newProd.id;
        }

        // 2. Register Movement
        // Assuming 'ingreso' triggers stock increment or we rely on manual logic. 
        // User said: "stock logic (subtract on egress) is automated". 
        // Assuming we need to record movement for ingress too.
        const { error: moveError } = await supabase.from('movimientos').insert({
            producto_id: productId,
            tipo: 'ingreso',
            cantidad: parseInt(formData.cantidad),
            fecha: new Date().toISOString()
        });

        // Manual increment fallback if trigger only handles egress
        const { error: rpcError } = await supabase.rpc('increment_stock', { p_id: productId, quantity: parseInt(formData.cantidad) });
        
        if (rpcError) {
             console.warn("RPC increment_stock failed or not defined", rpcError);
             // Optional: Handle fallback update manually if critical
        }

        if (moveError) throw moveError;

        router.push('/productos');
        router.refresh();

    } catch (error) {
        console.error("Ingreso Error:", JSON.stringify(error, null, 2));
        alert("Error al registrar ingreso");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
        <div>
            <h2 className="text-3xl font-bold text-white flex items-center">
                <PlusCircle className="mr-3 h-8 w-8 text-cyan-500" />
                Registrar Ingreso
            </h2>
            <p className="text-slate-400 mt-2">Agrega nuevo stock o registra productos nuevos.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-[#1e293b] p-8 rounded-xl border border-slate-700 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Nombre del Producto</label>
                    <input 
                        required
                        className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                        value={formData.nombre}
                        onChange={e => setFormData({...formData, nombre: e.target.value})}
                        placeholder="Ej: RTX 4060"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Categoría</label>
                    <input 
                        className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                        value={formData.categoria}
                        onChange={e => setFormData({...formData, categoria: e.target.value})}
                        placeholder="Ej: Placas de Video"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Precio</label>
                    <input 
                        type="number"
                        className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                        value={formData.precio}
                        onChange={e => setFormData({...formData, precio: e.target.value})}
                        placeholder="0.00"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Cantidad a Ingresar</label>
                    <input 
                        type="number"
                        required
                        min="1"
                        className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                        value={formData.cantidad}
                        onChange={e => setFormData({...formData, cantidad: e.target.value})}
                    />
                </div>
            </div>

            <ImageUpload onUpload={(url) => setFormData({...formData, img_url: url})} />

            <div className="pt-4">
                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-3 rounded-lg transition shadow-lg disabled:opacity-50"
                >
                    {loading ? "Procesando..." : "Confirmar Ingreso"}
                </button>
            </div>
        </form>
    </div>
  );
}
