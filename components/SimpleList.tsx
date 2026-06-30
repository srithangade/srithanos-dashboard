import { CheckCircle2 } from "lucide-react";

export function SimpleList({ items }: { items: string[] }) {
  return (
    <div className="grid gap-3">
      {items.map((item) => (
        <div key={item} className="flex items-start gap-3 rounded-lg border bg-card p-4 text-sm">
          <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-700" />
          <span>{item}</span>
        </div>
      ))}
    </div>
  );
}
