import "server-only";

import { chooseNextBestAction } from "@/lib/vault/nextBestAction";
import { actionQueue, clients, college, dueSoon, latestDaily, leads, morningActionPlan, projects, proof, systemHealth } from "@/lib/vault/queries";
import { firstAction, noteSummary, topThree } from "@/lib/vault/friendly";
import type { Note, VaultData } from "@/lib/vault/types";

export type RuleAnswer = {
  question: string;
  answer: string;
  href?: string;
  source?: string;
};

export type CloudBlockerSummary = {
  blockers: string[];
  syncReportExists?: boolean;
};

function href(note: Note | null | undefined) {
  return note ? `/note/${note.path}` : undefined;
}

function source(note: Note | null | undefined) {
  return note ? note.path : undefined;
}

export function buildRuleBasedAnswers(data: VaultData, cloud?: CloudBlockerSummary): RuleAnswer[] {
  const next = chooseNextBestAction(data) ?? morningActionPlan(data) ?? latestDaily(data);
  const daily = latestDaily(data);
  const plan = topThree(daily);
  const queue = actionQueue(data);
  const clientCount = clients(data).length;
  const leadCount = leads(data).length;
  const projectCount = projects(data).length;
  const collegeDue = dueSoon({ ...data, notes: college(data) }, 30);
  const proofNeedsWork = proof(data).filter((note) => note.nextAction || note.status.toLowerCase().includes("review"));
  const health = systemHealth(data);

  return [
    {
      question: "What should I do now?",
      answer: next ? firstAction(next) : "No clear next action is indexed yet. Open Today and add one specific next_action.",
      href: href(next),
      source: source(next),
    },
    {
      question: "What are today's top priorities?",
      answer: plan.length ? plan.join(" | ") : "No Top 3 found in the latest daily note. Add top_1, top_2, and top_3 properties or a Top 3 section.",
      href: href(daily),
      source: source(daily),
    },
    {
      question: "Where is the money queue?",
      answer: `${clientCount} active clients and ${leadCount} active leads are indexed. The action queue has ${queue.length} high-priority items.`,
      href: "/actions",
      source: "clients, leads, action queue",
    },
    {
      question: "What needs proof before I use it publicly?",
      answer: proofNeedsWork.length
        ? `${proofNeedsWork.length} proof notes need review or a next action. Start with ${proofNeedsWork[0].title}: ${noteSummary(proofNeedsWork[0])}`
        : "No active proof warnings with next actions are currently indexed.",
      href: href(proofNeedsWork[0]) ?? "/proof",
      source: source(proofNeedsWork[0]) ?? "proof dashboard",
    },
    {
      question: "Is the system healthy?",
      answer: `${health.totalNotes} notes indexed, ${health.parseErrors} parse errors, ${health.missingFrontmatter} notes missing properties, ${health.missingNextAction} serious notes missing next_action.`,
      href: "/system",
      source: "system health",
    },
    {
      question: "What is coming up for college?",
      answer: collegeDue.length
        ? `${collegeDue.length} college notes are due within 30 days. Start with ${collegeDue[0].title}: ${firstAction(collegeDue[0])}`
        : "No college deadline is due within 30 days in the indexed notes.",
      href: href(collegeDue[0]) ?? "/college",
      source: source(collegeDue[0]) ?? "college dashboard",
    },
    {
      question: "What builds are active?",
      answer: `${projectCount} active project notes are indexed. Open Builds for VenoxOS and system project work.`,
      href: "/projects",
      source: "projects dashboard",
    },
    {
      question: "What is blocking cloud setup?",
      answer: cloud?.blockers.length
        ? `Cloud setup still has ${cloud.blockers.length} blocker(s): ${cloud.blockers.join(" ")}`
        : cloud?.syncReportExists
          ? "Cloud setup has no app-detected env blockers. Review RLS behavior test and dry-run report before considering sync apply."
          : "Run the cloud checks and sync dry-run report before considering sync apply.",
      href: "/cloud",
      source: "cloud status",
    },
  ];
}
