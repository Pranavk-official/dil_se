"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getUsersAction, updateUserRoleAction, deleteUserAction } from "@/actions/user-actions";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PaginationControls } from "@/components/bakery/pagination-controls";
import { AdminTableSkeleton } from "@/components/bakery/skeletons";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { Role } from "@prisma/client";

interface Props {
  initialPage: number;
  searchQuery: string;
}

type UserWithOrderCount = {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  role: Role;
  lastActive: Date;
  _count: {
    orders: number;
  };
};

export function UsersTable({ initialPage, searchQuery }: Props) {
  const queryClient = useQueryClient();

  // --- QUERY: Fetch Users ---
  const { data, isLoading, isError } = useQuery({
    queryKey: ["users", initialPage, searchQuery],
    queryFn: () => getUsersAction({ page: initialPage, query: searchQuery }),
    staleTime: 5000, // Cache for 5 seconds
  });

  // --- MUTATION: Update Role ---
  const { mutate: updateRole, isPending: isUpdating } = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: Role }) => {
      const res = await updateUserRoleAction(id, role);
      if (!res.success) throw new Error(res.message);
      return res;
    },
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (err) => toast.error(err.message)
  });

  // --- MUTATION: Delete User ---
  const { mutate: deleteUser, isPending: isDeleting } = useMutation({
    mutationFn: async (id: string) => {
      const res = await deleteUserAction(id);
      if (!res.success) throw new Error(res.message);
      return res;
    },
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (err) => toast.error(err.message)
  });

  if (isLoading) return <AdminTableSkeleton />;
  if (isError) return <div className="p-4 text-red-500">Failed to load users.</div>;

  const users = data?.users || [];
  const totalCount = data?.totalCount || 0;

  return (
    <div className="bg-white rounded-xl border shadow-sm">
      <div className="overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead>Status</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Role (Edit)</TableHead>
              <TableHead className="text-center">Orders</TableHead>
              <TableHead>Last Active</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u: any) => {
              // Active if seen in last 5 mins
              const isOnline = new Date().getTime() - new Date(u.lastActive).getTime() < 5 * 60 * 1000;

              return (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className={`h-2.5 w-2.5 rounded-full ${isOnline ? "bg-green-500 animate-pulse" : "bg-slate-300"}`} />
                      <span className="text-xs text-muted-foreground">{isOnline ? "Online" : "Offline"}</span>
                    </div>
                  </TableCell>

                  <TableCell className="font-medium">{u.name || "Guest"}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>{u.phone || "-"}</TableCell>

                  <TableCell>
                    <Select
                      defaultValue={u.role}
                      onValueChange={(val) => updateRole({ id: u.id, role: val as Role })}
                      disabled={isUpdating}
                    >
                      <SelectTrigger className="h-8 w-28">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USER">User</SelectItem>
                        <SelectItem value="ADMIN">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>

                  <TableCell className="text-center">
                    <Badge variant="secondary">{u._count.orders}</Badge>
                  </TableCell>

                  <TableCell className="text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(u.lastActive), { addSuffix: true })}
                  </TableCell>

                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      onClick={() => {
                        if (confirm("Are you sure you want to delete this user?")) deleteUser(u.id);
                      }}
                      disabled={isDeleting}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}

            {users.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                  No users found matching your search.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="p-4 border-t">
        <PaginationControls totalCount={totalCount} pageSize={10} />
      </div>
    </div>
  );
}
