'use client';

import { useState } from 'react';
import { Search, Pencil } from 'lucide-react';
import Link from 'next/link';

interface Product {
    id: number;
    nombre: string;
    marca?: string;
    categoria?: string;
    precio: number;
    stock_actual: number;
    imagen_url?: string;
}

interface ProductTableProps {
    initialProducts: Product[];
}

export default function ProductTable({ initialProducts }: ProductTableProps) {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredProducts = initialProducts.filter((product) =>
        product.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.categoria && product.categoria.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (product.marca && product.marca.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="space-y-6">
            {/* Search Bar */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                    type="text"
                    placeholder="Buscar productos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-[#1e293b] border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-violet-500 placeholder-slate-500"
                    suppressHydrationWarning
                />
            </div>

            {/* Table */}
            <div className="border border-slate-700 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-400">
                        <thead className="text-xs text-slate-200 uppercase bg-[#1e293b] border-b border-slate-700">
                            <tr>
                                <th className="px-6 py-3">Nombre</th>
                                <th className="px-6 py-3">Marca</th>
                                <th className="px-6 py-3">Categoría</th>
                                <th className="px-6 py-3">Precio</th>
                                <th className="px-6 py-3 text-center">Stock</th>
                                <th className="px-6 py-3 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProducts.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-4 text-center">
                                        {initialProducts.length === 0
                                            ? "No hay productos registrados o no se pudo conectar a la base de datos."
                                            : "No se encontraron productos que coincidan con la búsqueda."}
                                    </td>
                                </tr>
                            ) : (
                                filteredProducts.map((product) => (
                                    <tr key={product.id} className="bg-[#0f172a] border-b border-slate-700 hover:bg-[#1e293b]/50 transition">
                                        <td className="px-6 py-4 font-medium text-white flex items-center gap-3">
                                            {product.imagen_url && (
                                                <img src={product.imagen_url} alt="" className="w-8 h-8 rounded bg-slate-700 object-cover" />
                                            )}
                                            {product.nombre}
                                        </td>
                                        <td className="px-6 py-4">
                                            {product.marca || '-'}
                                        </td>
                                        <td className="px-6 py-4">
                                            {product.categoria || '-'}
                                        </td>
                                        <td className="px-6 py-4 text-emerald-400">
                                            ${product.precio}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={
                                                (product.stock_actual || 0) < 5
                                                    ? "bg-red-500/10 text-red-500 px-2 py-1 rounded-full font-bold"
                                                    : "bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded-full"
                                            }>
                                                {product.stock_actual || 0}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link
                                                href={`/productos/edit/${product.id}`}
                                                className="inline-flex items-center justify-center p-2 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-lg transition"
                                                title="Editar producto"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Link>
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
