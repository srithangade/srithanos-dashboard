import { describe, expect, it } from "vitest";
import { buildRuleBasedAnswers } from "@/lib/assistant/ruleAnswers";
import { note, vault } from "./helpers";

describe("rule-based assistant", () => {
  it("answers from indexed notes without needing an AI call", () => {
    const data = vault([
      note({ path: "01 Daily/2026-06-30.md", type: "daily", frontmatter: { top_1: "Ship Phase 1" }, nextAction: "Open dashboard" }),
      note({ path: "03 Clients/Client.md", type: "client", priority: "urgent", nextAction: "Follow up with client" }),
    ]);

    const answers = buildRuleBasedAnswers(data);

    expect(answers.some((answer) => answer.question === "What should I do now?")).toBe(true);
    expect(answers.map((answer) => answer.answer).join(" ")).toContain("Follow up with client");
  });

  it("includes cloud setup blockers when supplied", () => {
    const answers = buildRuleBasedAnswers(vault([]), { blockers: ["Anon key is missing."], syncReportExists: true });
    const cloud = answers.find((answer) => answer.question === "What is blocking cloud setup?");

    expect(cloud?.answer).toContain("Anon key is missing.");
    expect(cloud?.href).toBe("/cloud");
  });
});
