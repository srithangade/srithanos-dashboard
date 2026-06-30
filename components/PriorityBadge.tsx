import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function PriorityBadge({ value }: { value?: string }) {
  if (!value) return null;
  const lower = value.toLowerCase();
  return (
    <Badge
      className={cn(
        "uppercase",
        lower === "p0" && "border-red-300 bg-red-50 text-red-800",
        lower === "p1" && "border-orange-300 bg-orange-50 text-orange-800",
        lower === "p2" && "border-blue-300 bg-blue-50 text-blue-800",
        lower === "p3" && "border-slate-300 bg-slate-50 text-slate-700",
      )}
    >
      {value}
    </Badge>
  );
}
