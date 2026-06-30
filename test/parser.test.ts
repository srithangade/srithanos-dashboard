import { describe, expect, it } from "vitest";
import { parseMarkdown } from "@/lib/vault/parseMarkdown";

const modifiedAt = "2026-06-30T00:00:00.000Z";

describe("markdown parser", () => {
  it("parses valid frontmatter", () => {
    const result = parseMarkdown("03 Clients/Client - Test.md", "---\ntype: client\nstatus: active\npriority: high\nnext_action: Call owner\n---\n# Client Test\nBody", modifiedAt);
    expect(result.error).toBeNull();
    expect(result.note?.type).toBe("client");
    expect(result.note?.nextAction).toBe("Call owner");
  });

  it("handles blank frontmatter without crashing", () => {
    const result = parseMarkdown("00 Home/Blank.md", "---\n---\n# Blank Title\nBody", modifiedAt);
    expect(result.error).toBeNull();
    expect(result.note?.title).toBe("Blank Title");
  });

  it("returns a parse error record for invalid frontmatter", () => {
    const result = parseMarkdown("Bad.md", "---\ntitle: [\n---\nBody", modifiedAt);
    expect(result.note).toBeNull();
    expect(result.error?.path).toBe("Bad.md");
  });

  it("strips wikilinks from excerpts", () => {
    const result = parseMarkdown("Daily.md", "---\ntype: daily\n---\nOpen [[Home]] then [[Today Dashboard|Today]].", modifiedAt);
    expect(result.note?.excerpt).toContain("Home");
    expect(result.note?.excerpt).toContain("Today");
    expect(result.note?.excerpt).not.toContain("[[");
  });

  it("uses title fallback from H1 and id fallback from path", () => {
    const result = parseMarkdown("01 Daily/My Daily Note.md", "No frontmatter\n# Actual Title", modifiedAt);
    expect(result.note?.title).toBe("Actual Title");
    expect(result.note?.id).toBe("01-daily-my-daily-note-md");
  });

  it("uses file name as title fallback when H1 is missing", () => {
    const result = parseMarkdown("01 Daily/Fallback Name.md", "Body only", modifiedAt);
    expect(result.note?.title).toBe("Fallback Name");
  });
});
