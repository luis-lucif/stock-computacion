"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, ArrowRightLeft, Settings, User, ChevronDown, ChevronRight, PlusCircle, MinusCircle, List } from "lucide-react";
import { cn } from "@/lib/utils";

type Route = {
  label: string;
  icon: any;
  href?: string;
  color: string;
  submenu?: {
    label: string;
    href: string;
    icon: any;
  }[];
};

const routes: Route[] = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/",
    color: "text-sky-500",
  },
  {
    label: "Productos",
    icon: Package,
    color: "text-violet-500",
    submenu: [
        {
            label: "Stock General",
            href: "/productos",
            icon: List
        },
        {
            label: "Ingreso",
            href: "/productos/ingreso",
            icon: PlusCircle
        },
        {
            label: "Salida",
            href: "/productos/salida",
            icon: MinusCircle
        }
    ]
  },
  {
    label: "Movimientos", // Keep as history view if needed, or remove if redundant with calendar
    icon: ArrowRightLeft,
    href: "/movimientos",
    color: "text-pink-700",
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [openSubmenu, setOpenSubmenu] = useState<string | null>("Productos"); // Default open for visibility

  const toggleSubmenu = (label: string) => {
    setOpenSubmenu(prev => prev === label ? null : label);
  };

  return (
    <div className="space-y-4 py-4 flex flex-col h-full bg-[#111827] text-white overflow-y-auto">
      <div className="px-3 py-2 flex-1">
        <Link href="/" className="flex items-center pl-3 mb-14">
          <div className="relative w-8 h-8 mr-4">
             <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-cyan-500 rounded-lg flex items-center justify-center font-bold text-xl">
                S
             </div>
          </div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-500 to-cyan-500">
            StockApp
          </h1>
        </Link>
        <div className="space-y-1">
          {routes.map((route) => (
            <div key={route.label}>
                {route.submenu ? (
                    <div 
                        onClick={() => toggleSubmenu(route.label)}
                        className={cn(
                            "text-sm group flex p-3 w-full justify-between items-center font-medium cursor-pointer hover:text-white hover:bg-white/10 rounded-lg transition",
                            pathname.startsWith("/productos") && route.label === "Productos" ? "text-white" : "text-zinc-400"
                        )}
                    >
                        <div className="flex items-center">
                            <route.icon className={cn("h-5 w-5 mr-3", route.color)} />
                            {route.label}
                        </div>
                        {openSubmenu === route.label ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </div>
                ) : (
                    <Link
                        href={route.href!}
                        className={cn(
                            "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:text-white hover:bg-white/10 rounded-lg transition",
                            pathname === route.href ? "text-white bg-white/10" : "text-zinc-400"
                        )}
                    >
                        <div className="flex items-center flex-1">
                            <route.icon className={cn("h-5 w-5 mr-3", route.color)} />
                            {route.label}
                        </div>
                    </Link>
                )}

                {/* Submenu Items */}
                {route.submenu && openSubmenu === route.label && (
                    <div className="ml-9 mt-1 space-y-1 border-l border-slate-700 pl-2">
                        {route.submenu.map((subItem) => (
                            <Link
                                key={subItem.href}
                                href={subItem.href}
                                className={cn(
                                    "text-sm group flex p-2 w-full justify-start font-medium cursor-pointer hover:text-white hover:bg-white/5 rounded-md transition",
                                    pathname === subItem.href ? "text-white bg-white/10" : "text-zinc-400"
                                )}
                            >
                                <subItem.icon className="h-4 w-4 mr-2" />
                                {subItem.label}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
          ))}
        </div>
      </div>
      <div className="px-3 py-2">
         <div className="flex items-center p-3 rounded-lg bg-card text-sm text-zinc-400">
            <User className="h-5 w-5 mr-3" />
            <span>Admin User</span>
         </div>
      </div>
    </div>
  );
}
