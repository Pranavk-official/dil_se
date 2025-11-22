import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface Props {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description: string;
  color?: "blue" | "amber" | "green" | "red" | "slate";
}

export function StatCard({ title, value, icon: Icon, description, color = "slate" }: Props) {
  const colors = {
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
    green: "bg-green-50 text-green-700",
    red: "bg-red-50 text-red-700",
    slate: "bg-slate-50 text-slate-700",
  };

  return (
    <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between space-x-4">
          <div className="flex flex-col space-y-1">
            <span className="text-sm font-medium text-muted-foreground">{title}</span>
            <span className="text-3xl font-bold tracking-tight">{value}</span>
          </div>
          <div className={cn("p-3 rounded-xl", colors[color])}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}
