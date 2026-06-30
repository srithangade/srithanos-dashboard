import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function StatusBadge({ value }: { value?: string }) {
  if (!value) return <Badge className="text-muted-foreground">no status</Badge>;
  const lower = value.toLowerCase();
  return (
    <Badge
      className={cn(
        lower.includes("active") && "border-emerald-300 bg-emerald-50 text-emerald-800",
        lower.includes("waiting") && "border-amber-300 bg-amber-50 text-amber-800",
        lower.includes("blocked") && "border-red-300 bg-red-50 text-red-800",
        lower.includes("done") && "border-slate-300 bg-slate-50 text-slate-700",
      )}
    >
      {value}
    </Badge>
  );
}
