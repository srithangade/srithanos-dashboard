import { describe, expect, it } from "vitest";
import { toObsidianUri } from "@/lib/vault/obsidianLinks";

describe("Obsidian URI", () => {
  it("encodes vault name and relative file path", () => {
    const uri = toObsidianUri("Srithan's vault", "00 Home/Morning Action Plan.md");
    expect(uri).toBe("obsidian://open?vault=Srithan%27s%20vault&file=00%20Home%2FMorning%20Action%20Plan.md");
  });
});
