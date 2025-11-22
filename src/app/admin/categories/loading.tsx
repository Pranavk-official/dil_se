import { AdminTableSkeleton } from "@/components/bakery/skeletons";
export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 h-64 bg-white border rounded-lg p-6">
           <AdminTableSkeleton />
        </div>
        <div className="md:col-span-2">
           <AdminTableSkeleton />
        </div>
      </div>
    </div>
  );
}
