import path from "node:path";
import { describe, expect, it } from "vitest";
import { resolveSafeNotePath } from "@/lib/vault/pathSafety";

describe("path safety", () => {
  const root = path.resolve("C:/vault");

  it("allows valid markdown note paths", () => {
    const result = resolveSafeNotePath(root, "00 Home/Home.md");
    expect(result.ok).toBe(true);
  });

  it("rejects ../ paths", () => {
    expect(resolveSafeNotePath(root, "../secret.md").ok).toBe(false);
  });

  it("rejects ..\\ paths", () => {
    expect(resolveSafeNotePath(root, "..\\secret.md").ok).toBe(false);
  });

  it("rejects absolute paths", () => {
    expect(resolveSafeNotePath(root, "C:/Windows/win.ini.md").ok).toBe(false);
  });

  it("rejects non-markdown paths", () => {
    expect(resolveSafeNotePath(root, "00 Home/Home.txt").ok).toBe(false);
  });

  it("rejects paths outside vault root", () => {
    expect(resolveSafeNotePath(root, "safe/../../secret.md").ok).toBe(false);
  });
});
