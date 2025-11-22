import { getSessionAction } from "@/actions/auth-actions";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/bakery/admin-sidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSessionAction();
  
  // Double check security in layout (middleware handles the redirect usually)
  if (!session || session.role !== "ADMIN") {
    redirect("/login"); 
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto h-screen">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
