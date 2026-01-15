"use client";

import { useState } from "react";
import { Upload, X } from "lucide-react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";

export function ImageUpload({ onUpload }: { onUpload: (url: string) => void }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));
    setUploading(true);

    try {
        if (!supabase) throw new Error("Supabase client not initialized");

        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
            .from('productos-imagenes')
            .upload(filePath, file);

        if (uploadError) {
            throw uploadError;
        }

        const { data } = supabase.storage
            .from('productos-imagenes')
            .getPublicUrl(filePath);

        onUpload(data.publicUrl);

    } catch (error) {
        console.error("Error uploading image:", error);
        alert("Error al subir imagen");
        setPreview(null);
    } finally {
        setUploading(false);
    }
  };

  return (
    <div className="w-full">
        <label className="block text-sm font-medium text-slate-300 mb-2">Imagen del Producto</label>
        {preview ? (
            <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-slate-600">
                <Image src={preview} alt="Upload preview" fill className="object-cover" />
                <button 
                    onClick={() => { setPreview(null); onUpload(""); }}
                    className="absolute top-1 right-1 bg-black/50 p-1 rounded-full text-white hover:bg-red-500 transition"
                    type="button"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
        ) : (
            <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-700 border-dashed rounded-lg cursor-pointer hover:bg-[#1e293b] hover:border-slate-500 transition">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-2 text-slate-400" />
                        <p className="text-sm text-slate-500">
                            <span className="font-semibold">{uploading ? "Subiendo..." : "Click para subir"}</span>
                        </p>
                    </div>
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} disabled={uploading} />
                </label>
            </div>
        )}
    </div>
  );
}
