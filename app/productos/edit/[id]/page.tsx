'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter, useParams } from 'next/navigation';
import { Save, ArrowLeft } from 'lucide-react';
import { ImageUpload } from '@/components/ImageUpload';

export default function EditProductPage() {
    const router = useRouter();
    const params = useParams(); // { id: string }

    // For Next.js 13+ app directory, params might need to be awaited in server components, 
    // but in client component hooks it's direct. Wait, in Next 15+ it's a Promise?
    // Let's assume standard behavior for now, but handle if it's async in newer Text
    // Actually, in Client Components in Next 15 `useParams` returns ReadonlyURLSearchParams or similar
    // We will use standard `useParams`.

    const id = params?.id;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        nombre: '',
        marca: '',
        categoria: '',
        precio: '',
        stock_actual: '',
        imagen_url: ''
    });

    useEffect(() => {
        if (id && supabase) {
            supabase
                .from('productos')
                .select('*')
                .eq('id', id)
                .single()
                .then(({ data, error }) => {
                    if (data) {
                        setFormData({
                            nombre: data.nombre,
                            marca: data.marca || '',
                            categoria: data.categoria || '',
                            precio: data.precio.toString(),
                            stock_actual: data.stock_actual.toString(),
                            imagen_url: data.imagen_url || ''
                        });
                    }
                    if (error) console.error(error);
                    setLoading(false);
                });
        }
    }, [id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (parseInt(formData.stock_actual) < 0) {
            alert("El stock no puede ser negativo.");
            return;
        }

        setSaving(true);
        try {
            if (!supabase) throw new Error("No connected");

            // Update with Marca
            const updatePayload: any = {
                nombre: formData.nombre,
                marca: formData.marca,
                categoria: formData.categoria,
                precio: parseFloat(formData.precio),
                stock_actual: parseInt(formData.stock_actual),
                imagen_url: formData.imagen_url
            };

            const { error: fullError } = await supabase
                .from('productos')
                .update(updatePayload)
                .eq('id', id);

            if (fullError) {
                // Fallback if Marca column doesn't exist
                if (fullError.message?.includes("column") || fullError.code === "PGRST204") {
                    alert("⚠️ ERROR: No se guardó la MARCA. \n\nLa base de datos no tiene la columna ' marca'.\nPor favor ejecuta el script SQL en Supabase para arreglar esto.");
                    console.warn("Marca column missing, updating without it.");
                    delete updatePayload.marca;
                    const { error: retryError } = await supabase
                        .from('productos')
                        .update(updatePayload)
                        .eq('id', id);

                    if (retryError) throw retryError;
                } else {
                    throw fullError;
                }
            }

            router.push('/productos');
            router.refresh();

        } catch (error: any) {
            console.error(error);
            alert(`Error al actualizar: ${error.message}`);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="text-white p-8">Cargando datos...</div>;

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <button
                    onClick={() => router.back()}
                    className="flex items-center text-slate-400 hover:text-white transition"
                >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Volver
                </button>
                <h2 className="text-2xl font-bold text-white">Editar Producto</h2>
            </div>

            <form onSubmit={handleSubmit} className="bg-[#1e293b] p-8 rounded-xl border border-slate-700 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Nombre</label>
                        <input
                            required
                            className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-violet-500 outline-none"
                            value={formData.nombre}
                            onChange={e => setFormData({ ...formData, nombre: e.target.value })}
                            suppressHydrationWarning
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Marca</label>
                        <input
                            className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-violet-500 outline-none"
                            value={formData.marca}
                            onChange={e => setFormData({ ...formData, marca: e.target.value })}
                            suppressHydrationWarning
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Categoría</label>
                        <input
                            className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-violet-500 outline-none"
                            value={formData.categoria}
                            onChange={e => setFormData({ ...formData, categoria: e.target.value })}
                            suppressHydrationWarning
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Precio</label>
                        <input
                            type="number"
                            className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-violet-500 outline-none"
                            value={formData.precio}
                            onChange={e => setFormData({ ...formData, precio: e.target.value })}
                            suppressHydrationWarning
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Stock Actual (Corrección manual)</label>
                        <input
                            type="number"
                            required
                            className="w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-violet-500 outline-none"
                            value={formData.stock_actual}
                            onChange={e => setFormData({ ...formData, stock_actual: e.target.value })}
                            suppressHydrationWarning
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Imagen</label>
                    <ImageUpload onUpload={(url) => setFormData({ ...formData, imagen_url: url })} />
                    {formData.imagen_url && (
                        <div className="mt-2">
                            <p className="text-xs text-slate-500 mb-1">Imagen actual:</p>
                            <img src={formData.imagen_url} alt="Current" className="h-20 w-20 object-cover rounded border border-slate-600" />
                        </div>
                    )}
                </div>

                <div className="pt-4">
                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full bg-violet-600 hover:bg-violet-500 text-white font-bold py-3 rounded-lg transition shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        <Save className="h-5 w-5" />
                        {saving ? "Guardando..." : "Guardar Cambios"}
                    </button>
                </div>
            </form>
        </div>
    );
}
