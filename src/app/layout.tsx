import type { Metadata } from "next";
import "./globals.css";
import RootProvider from "@/components/providers/root-provider";
import { Navbar } from "@/components/bakery/navbar";

export const metadata: Metadata = {
  title: "Dil Se Bakery",
  description: "Fresh baked goods ordered with love",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-slate-50 min-h-screen flex flex-col">
        <RootProvider>
           <Navbar />
           <main className="flex-grow">
             {children}
           </main>
           <footer className="bg-slate-900 text-slate-400 text-center p-6 mt-12">
             <p>&copy; {new Date().getFullYear()} Dil Se Bakery. Made with ❤️</p>
           </footer>
        </RootProvider>
      </body>
    </html>
  );
}
