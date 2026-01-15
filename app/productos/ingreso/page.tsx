"use client";

import { useState } from "react";
import { ImageUpload } from "@/components/ImageUpload";
import { supabase } from "@/lib/supabase";
import { useSearchParams, useRouter } from "next/navigation";
import { PlusCircle } from "lucide-react";

export default function IngresoPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const preSelectedId = searchParams.get('productId');

    const [formData, setFormData] = useState({
        nombre: "",
        marca: "",
        categoria: "",
        precio: "",
        cantidad: "",
        img_url: ""
    });
    const [loading, setLoading] = useState(false);
    const [products, setProducts] = useState<any[]>([]);
    const [suggestions, setSuggestions] = useState<any[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [selectedProductId, setSelectedProductId] = useState<number | null>(null);

    // Fetch products for autocomplete and pre-selection
    useState(() => {
        if (supabase) {
            supabase.from('productos').select('*').then(({ data, error }) => {
                if (data) {
                    setProducts(data);

                    // Handle pre-selection if param exists
                    if (preSelectedId) {
                        const target = data.find((p: any) => p.id === parseInt(preSelectedId));
                        if (target) {
                            setFormData({
                                nombre: target.nombre,
                                marca: target.marca || "",
                                categoria: target.categoria || "",
                                precio: target.precio.toString(),
                                cantidad: "",
                                img_url: target.imagen_url || ""
                            });
                            setSelectedProductId(target.id);
                        }
                    }
                }
                if (error) console.error("Error loading products:", error);
            });
        }
    });

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setFormData({ ...formData, nombre: value });

        // Filter suggestions
        if (value.length > 0) {
            const matched = products.filter(p => p.nombre.toLowerCase().includes(value.toLowerCase()));
            setSuggestions(matched);
            setShowSuggestions(true);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }

        // Reset selected ID if user changes name
        if (selectedProductId) setSelectedProductId(null);
    };

    const selectSuggestion = (product: any) => {
        setFormData({
            ...formData,
            nombre: product.nombre,
            categoria: product.categoria || "",
            precio: product.precio.toString(),
            img_url: product.imagen_url || ""
        });
        setSelectedProductId(product.id);
        setShowSuggestions(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (!supabase) throw new Error("No connected");

            let productId = selectedProductId;

            // Ensure product exists or find it
            if (!productId) {
                const { data: existing } = await supabase
                    .from('productos')
                    .select('id')
                    .eq('nombre', formData.nombre)
                    .single();

                if (existing) {
                    productId = existing.id;
                } else {
                    // Create new
                    // Try to insert with Marca
                    let { data: newProd, error: createError } = await supabase
                        .from('productos')
                        .insert({
                            nombre: formData.nombre,
                            marca: formData.marca,
                            categoria: formData.categoria,
                            precio: parseFloat(formData.precio),
                            stock_actual: 0,
                            imagen_url: formData.img_url
                        })
                        .select()
                        .single();

                    // Fallback if Marca column doesn't exist
                    if (createError && (createError.message?.includes("column") || createError.code === "PGRST204")) {
                        console.warn("Marca column missing, creating product without it.");
                        const { data: retryProd, error: retryError } = await supabase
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

                        newProd = retryProd;
                        createError = retryError;
                    }

                    if (createError) throw createError;
                    productId = newProd.id;
                }
            }

            // 2. Register Movement
            const { error: moveError } = await supabase.from('movimientos').insert({
                producto_id: productId,
                tipo: 'ingreso',
                cantidad: parseInt(formData.cantidad),
                fecha: new Date().toISOString()
            });

            // 3. Update stock
            const { data: currentProd, error: fetchError } = await supabase
                .from('productos')
                .select('stock_actual')
                .eq('id', productId)
                .single();

            if (fetchError) console.warn("Could not fetch current stock for update", fetchError);

            if (currentProd) {
                const newStock = (currentProd.stock_actual || 0) + parseInt(formData.cantidad);
                const { error: updateError } = await supabase
                    .from('productos')
                    .update({ stock_actual: newStock })
                    .eq('id', productId);

                if (updateError) console.error("Failed to update stock_actual", updateError);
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
                    <div className="space-y-2 relative">
                        <label className="text-sm font-medium text-slate-300">Nombre del Producto</label>
                        <input
                            required
                            className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                            value={formData.nombre}
                            onChange={handleNameChange}
                            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                            placeholder="Ej: RTX 4060"
                            autoComplete="off"
                            suppressHydrationWarning
                        />
                        {showSuggestions && suggestions.length > 0 && (
                            <div className="absolute z-10 w-full bg-[#0f172a] border border-slate-700 rounded-lg shadow-xl max-h-48 overflow-y-auto mt-1">
                                {suggestions.map(s => (
                                    <div
                                        key={s.id}
                                        className="px-4 py-2 hover:bg-slate-700 cursor-pointer text-slate-200 text-sm"
                                        onClick={() => selectSuggestion(s)}
                                    >
                                        {s.nombre}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Marca</label>
                        <input
                            className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                            value={formData.marca}
                            onChange={e => setFormData({ ...formData, marca: e.target.value })}
                            placeholder="Ej: ASUS"
                            suppressHydrationWarning
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Categoría</label>
                        <input
                            className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                            value={formData.categoria}
                            onChange={e => setFormData({ ...formData, categoria: e.target.value })}
                            placeholder="Ej: Placas de Video"
                            suppressHydrationWarning
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Precio</label>
                        <input
                            type="number"
                            className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                            value={formData.precio}
                            onChange={e => setFormData({ ...formData, precio: e.target.value })}
                            placeholder="0.00"
                            suppressHydrationWarning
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
                            onChange={e => setFormData({ ...formData, cantidad: e.target.value })}
                            suppressHydrationWarning
                        />
                    </div>
                </div>

                <ImageUpload onUpload={(url) => setFormData({ ...formData, img_url: url })} />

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
