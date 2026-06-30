function stripHtml(value: string) {
  return value.replace(/<[^>]*>/g, "");
}

function inline(value: string) {
  return stripHtml(value)
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
}

export function MarkdownPreview({ body }: { body: string }) {
  const lines = body.replace(/```[\s\S]*?```/g, "").split(/\r?\n/);
  return (
    <div className="space-y-3 text-sm leading-6">
      {lines.map((raw, index) => {
        const line = raw.trim();
        if (!line) return null;
        if (/^#{1,3}\s+/.test(line)) {
          const level = line.match(/^#+/)?.[0].length ?? 1;
          const text = inline(line.replace(/^#+\s+/, ""));
          const className = level === 1 ? "text-xl font-semibold" : level === 2 ? "text-lg font-semibold" : "font-semibold";
          return <h2 key={index} className={className}>{text}</h2>;
        }
        if (/^[-*]\s+/.test(line)) return <p key={index} className="pl-4">- {inline(line.replace(/^[-*]\s+/, ""))}</p>;
        if (/^\d+\.\s+/.test(line)) return <p key={index} className="pl-4">{inline(line)}</p>;
        if (/^>\s+/.test(line)) return <blockquote key={index} className="border-l-2 pl-3 text-muted-foreground">{inline(line.replace(/^>\s+/, ""))}</blockquote>;
        return <p key={index}>{inline(line)}</p>;
      })}
    </div>
  );
}
