"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { MinusCircle } from "lucide-react";
import ProductSelector from "@/components/Products/ProductSelector";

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
            // Filter products locally or in query. Query: .gt('stock_actual', 0)
            // But let's filter locally to be safe if column is null initially (handled as 0)
            supabase.from('productos')
                .select('id, nombre, stock_actual, imagen_url, categoria')
                .then(({ data, error }) => {
                    if (data) {
                        // Filter out products with 0 or negative stock
                        const availableProducts = data.filter((p: any) => (p.stock_actual || 0) > 0);
                        setProducts(availableProducts);
                    }
                    if (error) console.error("Error fetching products:", error);
                });
        }
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.producto_id) {
            alert("Por favor seleccione un producto");
            return;
        }

        const selectedProd = products.find(p => p.id.toString() === formData.producto_id);
        const qty = parseInt(formData.cantidad);

        if (selectedProd) {
            if (qty > (selectedProd.stock_actual || 0)) {
                alert(`Error: La cantidad supera el stock disponible (${selectedProd.stock_actual}).`);
                return;
            }
        }

        setLoading(true);

        try {
            if (!supabase) throw new Error("No connected");

            // Register Movement
            // Attempt 1: Full insert with new columns
            const { error: fullError } = await supabase.from('movimientos').insert({
                producto_id: parseInt(formData.producto_id),
                tipo: 'salida',
                cantidad: qty,
                fecha: new Date().toISOString(),
                motivo: formData.motivo || "Sin motivo",
                usuario: "Admin"
            });

            if (fullError) {
                console.warn("Full insert failed, reducing columns...", fullError.message);

                // Attempt 2: Basic insert (Backwards compatibility)
                if (fullError.message?.includes("column") || fullError.code === "PGRST204") {
                    const { error: basicError } = await supabase.from('movimientos').insert({
                        producto_id: parseInt(formData.producto_id),
                        tipo: 'salida',
                        cantidad: qty,
                        fecha: new Date().toISOString()
                    });
                    if (basicError) throw basicError;
                } else {
                    throw fullError;
                }
            }

            // Manual decrement fallback (or primary method if no trigger)
            // 1. Get current stock
            const { data: currentProd, error: fetchError } = await supabase
                .from('productos')
                .select('stock_actual')
                .eq('id', parseInt(formData.producto_id))
                .single();

            if (fetchError) console.warn("Could not fetch current stock for update", fetchError);

            if (currentProd) {
                const newStock = (currentProd.stock_actual || 0) - parseInt(formData.cantidad);
                const { error: updateError } = await supabase
                    .from('productos')
                    .update({ stock_actual: newStock })
                    .eq('id', parseInt(formData.producto_id));

                if (updateError) console.error("Failed to update stock_actual", updateError);
            }

            router.push('/productos');
            router.refresh();

        } catch (error: any) {
            console.error("Error completo:", JSON.stringify(error, null, 2));
            if (error?.message) console.error("Mensaje:", error.message);
            if (error?.details) console.error("Detalles:", error.details);
            if (error?.hint) console.error("Hint:", error.hint);

            // Show visible alert
            alert(`Error al registrar salida: ${error?.message || "Revisa la consola"}`);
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

                <ProductSelector
                    products={products}
                    selectedId={formData.producto_id}
                    onSelect={(id) => setFormData({ ...formData, producto_id: id.toString() })}
                />

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Cantidad</label>
                    <input
                        type="number"
                        required
                        min="1"
                        className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-violet-500 outline-none"
                        value={formData.cantidad}
                        onChange={e => setFormData({ ...formData, cantidad: e.target.value })}
                        suppressHydrationWarning
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Motivo / Cliente</label>
                    <input
                        className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-violet-500 outline-none"
                        value={formData.motivo}
                        onChange={e => setFormData({ ...formData, motivo: e.target.value })}
                        placeholder="Venta mostrador, Defectuoso..."
                        suppressHydrationWarning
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
