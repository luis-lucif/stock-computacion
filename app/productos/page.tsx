import { supabase } from "@/lib/supabase";
import ProductTable from "@/components/Products/ProductTable";

export const dynamic = 'force-dynamic';

export default async function StockGeneralPage() {
    let products: any[] = [];

    if (supabase) {
        const { data } = await supabase
            .from('productos')
            .select('*')
            .order('nombre', { ascending: true });

        products = data || [];
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight text-white">Stock General</h2>
            </div>

            <ProductTable initialProducts={products} />
        </div>
    );
}
