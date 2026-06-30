import { describe, expect, it } from "vitest";
import { activeNotes, clients, leads, outreachItems } from "@/lib/vault/queries";
import { note, vault } from "./helpers";

describe("classification", () => {
  it("counts type client as real client", () => {
    const data = vault([note({ type: "client", path: "03 Clients/Client - A.md" })]);
    expect(clients(data)).toHaveLength(1);
  });

  it("does not count client tools as clients", () => {
    const data = vault([note({ type: "workflow", path: "03 Clients/Client Delivery Checklist.md" })]);
    expect(clients(data)).toHaveLength(0);
  });

  it("counts type lead as real lead", () => {
    const data = vault([note({ type: "lead", path: "04 Leads/Lead - A.md" })]);
    expect(leads(data)).toHaveLength(1);
  });

  it("does not count lead tools as leads", () => {
    const data = vault([note({ type: "workflow", path: "04 Leads/Lead Intake.md" })]);
    expect(leads(data)).toHaveLength(0);
  });

  it("does not count outreach tools as real messages", () => {
    const data = vault([note({ type: "workflow", path: "04 Leads/Outreach Script Bank.md", nextAction: "Review" })]);
    expect(outreachItems(data)).toHaveLength(0);
  });

  it("excludes quarantine and review notes from active views", () => {
    const data = vault([
      note({ type: "lead", path: "_Quarantine/Lead.md" }),
      note({ type: "client", path: "_Review/Client.md" }),
      note({ type: "client", path: "03 Clients/Client - Active.md" }),
    ]);
    expect(activeNotes(data)).toHaveLength(1);
    expect(clients(data)).toHaveLength(1);
    expect(leads(data)).toHaveLength(0);
  });
});
