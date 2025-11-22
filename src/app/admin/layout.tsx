import { AdminNav } from "@/components/bakery/admin-nav";
import { getSessionAction } from "@/actions/auth-actions";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSessionAction();
  
  if (!session || session.role !== "ADMIN") {
    redirect("/login"); 
  }

  return (
    <div className="container mx-auto p-4">
      <div className="mb-4">
        <h1 className="text-xl font-bold text-slate-900">Bakery Admin</h1>
      </div>
      <AdminNav />
      {children}
    </div>
  );
}
