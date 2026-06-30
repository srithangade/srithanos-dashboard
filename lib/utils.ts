export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function truncateText(value: string, max = 180) {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trim()}...`;
}

export function cleanDisplayText(value: string, max = 180) {
  const clean = value
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1");
  return truncateText(clean, max);
}

export function titleFromPath(pathValue: string) {
  const fileName = pathValue.split(/[\\/]/).pop() ?? pathValue;
  return fileName.replace(/\.md$/i, "").replace(/[-_]/g, " ");
}

export function formatCount(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}
