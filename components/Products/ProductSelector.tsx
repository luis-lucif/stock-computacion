'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown, Check } from 'lucide-react';

interface Product {
    id: number;
    nombre: string;
    stock_actual: number;
    imagen_url?: string;
    categoria?: string;
}

interface ProductSelectorProps {
    products: Product[];
    selectedId: number | string;
    onSelect: (productId: number | string) => void;
}

export default function ProductSelector({ products, selectedId, onSelect }: ProductSelectorProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Find selected product object for display
    const selectedProduct = products.find(p => p.id.toString() === selectedId.toString());

    // Filter products
    const filteredProducts = products.filter(p =>
        p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.categoria && p.categoria.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // Update search term when selection changes (optional, good for UX)
    useEffect(() => {
        if (selectedProduct) {
            setSearchTerm(selectedProduct.nombre);
        } else {
            setSearchTerm('');
        }
    }, [selectedProduct]);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [wrapperRef]);

    const handleSelect = (product: Product) => {
        onSelect(product.id);
        setIsOpen(false);
        setSearchTerm(product.nombre);
    };

    return (
        <div className="relative" ref={wrapperRef}>
            <label className="text-sm font-medium text-slate-300 mb-2 block">Producto</label>
            <div className="relative">
                <div
                    className="flex items-center w-full bg-[#0f172a] border border-slate-700 rounded-lg px-4 py-2 text-white focus-within:ring-2 focus-within:ring-violet-500 transition cursor-text"
                    onClick={() => {
                        setIsOpen(true);
                        // If selecting again, maybe clear search or keep it? 
                        // Let's select all text nicely or just focus
                    }}
                >
                    <Search className="h-4 w-4 text-slate-400 mr-2" />
                    <input
                        type="text"
                        className="bg-transparent border-none outline-none w-full text-white placeholder-slate-500"
                        placeholder="Buscar producto..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setIsOpen(true);
                        }}
                        onFocus={() => setIsOpen(true)}
                        suppressHydrationWarning
                    />
                    <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </div>
            </div>

            {/* Dropdown Results */}
            {isOpen && (
                <div className="absolute z-10 w-full mt-1 bg-[#1e293b] border border-slate-700 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                    {filteredProducts.length === 0 ? (
                        <div className="px-4 py-3 text-slate-400 text-sm text-center">
                            No se encontraron productos
                        </div>
                    ) : (
                        filteredProducts.map(product => (
                            <div
                                key={product.id}
                                onClick={() => handleSelect(product)}
                                className={`
                                    px-4 py-3 cursor-pointer flex items-center justify-between
                                    hover:bg-slate-700/50 transition border-b border-slate-700/50 last:border-0
                                    ${selectedId.toString() === product.id.toString() ? 'bg-violet-500/10' : ''}
                                `}
                            >
                                <div className="flex items-center gap-3">
                                    {product.imagen_url ? (
                                        <img src={product.imagen_url} alt="" className="w-8 h-8 rounded bg-slate-800 object-cover" />
                                    ) : (
                                        <div className="w-8 h-8 rounded bg-slate-800 flex items-center justify-center text-xs text-slate-500">
                                            IMG
                                        </div>
                                    )}
                                    <div>
                                        <div className="text-sm font-medium text-white">{product.nombre}</div>
                                        <div className="text-xs text-slate-400">Stock: {product.stock_actual}</div>
                                    </div>
                                </div>
                                {selectedId.toString() === product.id.toString() && (
                                    <Check className="h-4 w-4 text-violet-500" />
                                )}
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
