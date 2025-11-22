import { Navbar } from "@/components/bakery/navbar";

export default function ShopLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        {children}
      </main>
      <footer className="bg-slate-900 text-slate-400 text-center p-6 mt-auto">
        <p>&copy; {new Date().getFullYear()} Dil Se Bakery. Made with ❤️</p>
      </footer>
    </div>
  );
}
