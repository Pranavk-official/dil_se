import { SearchBar } from "@/components/shared/search-bar";
import { UsersTable } from "@/components/bakery/users-table";

export const dynamic = "force-dynamic";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const params = await searchParams;
  const page = Number(params?.page) || 1;
  const query = params?.q || "";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">User Management</h2>
          <p className="text-muted-foreground">Manage registered customers and administrators.</p>
        </div>
        <SearchBar placeholder="Search name or email..." className="w-full sm:w-80" />
      </div>

      <UsersTable initialPage={page} searchQuery={query} />
    </div>
  );
}
