import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ error: 'Supabase credentials missing' }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  /* SCHEMA CORRECTED SEED */

  const items = [
    { nombre: "Procesador Intel Core i7 13700K", target_stock: 15, precio: 450, categoria: "Procesadores" },
    { nombre: "Placa de Video Nvidia RTX 4060", target_stock: 3, precio: 350, categoria: "Placas de Video" },
    { nombre: "Memoria RAM Corsair Vengeance 16GB", target_stock: 25, precio: 80, categoria: "Memorias RAM" },
    { nombre: "SSD NVMe Samsung 980 Pro 1TB", target_stock: 2, precio: 120, categoria: "Almacenamiento" },
    { nombre: "Monitor LG UltraGear 27''", target_stock: 10, precio: 300, categoria: "Monitores" }
  ];

  const results = [];

  for (const item of items) {
    // 1. Insert Product
    // Note: We avoid inserting 'stock_actual' directly if the trigger handles it, 
    // but if the trigger is ON UPDATE/INSERT of MOVEMENTS, initial stock is 0.
    // If the database has a default 0 for stock_actual, we are good.
    const { data: prodData, error: prodError } = await supabase
        .from('productos')
        .insert({ 
            nombre: item.nombre, 
            precio: item.precio, 
            categoria: item.categoria,
            imagen_url: null // Using correct column
        })
        .select('id')
        .single();
    
    if (prodError) {
        results.push({ item: item.nombre, status: 'error_insert', error: prodError });
        continue;
    }

    // 2. Insert Movement (Ingreso)
    if (item.target_stock > 0) {
        const { error: movError } = await supabase
            .from('movimientos')
            .insert({
                producto_id: prodData.id,
                tipo: 'ingreso',
                cantidad: item.target_stock,
                fecha: new Date().toISOString()
            });
        
        results.push({ item: item.nombre, status: movError ? 'error_mov' : 'success', movError });
    } else {
        results.push({ item: item.nombre, status: 'success' });
    }
  }

  return NextResponse.json({ message: 'Seed Completed', results });
}

