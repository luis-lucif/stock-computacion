import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Stock Application",
  description: "Computer Stock Management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <div className="h-full relative bg-background">
          <div className="hidden h-full md:flex md:w-72 md:flex-col md:fixed md:inset-y-0 z-[80] bg-card border-r border-slate-700">
            <Sidebar />
          </div>
          <main className="md:pl-72 h-full">
            <div className="h-full p-8">
                {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
