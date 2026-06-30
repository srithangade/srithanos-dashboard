import "server-only";

import matter from "gray-matter";
import path from "node:path";
import { cleanDisplayText, titleFromPath } from "@/lib/utils";
import type { Frontmatter, Note, ParseErrorRecord, Primitive } from "./types";

function normalizePrimitive(value: unknown): Primitive | Primitive[] {
  if (Array.isArray(value)) return value.map((item) => String(item));
  if (value === null || value === undefined) return "";
  if (["string", "number", "boolean"].includes(typeof value)) return value as Primitive;
  return String(value);
}

function normalizeFrontmatter(data: Record<string, unknown>): Frontmatter {
  return Object.fromEntries(Object.entries(data).map(([key, value]) => [key, normalizePrimitive(value)]));
}

function field(frontmatter: Frontmatter, key: string) {
  const value = frontmatter[key];
  if (Array.isArray(value)) return value.join(", ");
  return String(value ?? "").trim();
}

function findH1(body: string) {
  return body.split(/\r?\n/).find((line) => /^#\s+/.test(line))?.replace(/^#\s+/, "").trim();
}

function makeExcerpt(body: string) {
  const stripped = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .split(/\r?\n/)
    .map((line) => line.replace(/^#+\s*/, "").replace(/[-*]\s+\[[ x]\]\s+/i, "").trim())
    .filter((line) => line && !line.startsWith("---"))
    .join(" ");
  return cleanDisplayText(stripped, 180);
}

function findLinks(body: string) {
  const links = new Set<string>();
  for (const match of body.matchAll(/\[\[([^\]|#]+)(?:[#|][^\]]*)?\]\]/g)) {
    links.add(match[1].trim());
  }
  return [...links];
}

export function parseMarkdown(relativePath: string, source: string, modifiedAt: string): { note: Note | null; error: ParseErrorRecord | null } {
  try {
    const parsed = matter(source);
    const frontmatter = normalizeFrontmatter(parsed.data);
    const title = field(frontmatter, "title") || findH1(parsed.content) || titleFromPath(relativePath);
    const note: Note = {
      id: field(frontmatter, "id") || relativePath.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      path: relativePath.split(path.sep).join("/"),
      title,
      body: parsed.content,
      excerpt: makeExcerpt(parsed.content),
      frontmatter,
      rawFrontmatter: parsed.matter ?? "",
      type: field(frontmatter, "type"),
      status: field(frontmatter, "status"),
      priority: field(frontmatter, "priority"),
      deadline: field(frontmatter, "deadline"),
      nextAction: field(frontmatter, "next_action"),
      modifiedAt,
      links: findLinks(parsed.content),
    };
    return { note, error: null };
  } catch (error) {
    return {
      note: null,
      error: {
        path: relativePath.split(path.sep).join("/"),
        message: error instanceof Error ? error.message : "Invalid frontmatter or markdown parse error.",
      },
    };
  }
}
