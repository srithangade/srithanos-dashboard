export function EmptyState({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
      <p className="font-medium text-foreground">{title}</p>
      {detail ? <p className="mt-1">{detail}</p> : null}
    </div>
  );
}
