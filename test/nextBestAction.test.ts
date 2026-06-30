import { describe, expect, it } from "vitest";
import { chooseNextBestAction } from "@/lib/vault/nextBestAction";
import { note, vault } from "./helpers";

describe("next best action", () => {
  it("urgent next_action beats low priority", () => {
    const urgent = note({ title: "Urgent", priority: "urgent", nextAction: "Do urgent" });
    const low = note({ title: "Low", priority: "low", nextAction: "Do low" });
    expect(chooseNextBestAction(vault([low, urgent]))?.title).toBe("Urgent");
  });

  it("client action beats system/debug action", () => {
    const system = note({ title: "System Debug", path: "_System/QA/debug.md", type: "qa", priority: "urgent", nextAction: "Debug" });
    const client = note({ title: "Client", path: "03 Clients/Client.md", type: "client", priority: "high", nextAction: "Call client" });
    expect(chooseNextBestAction(vault([system, client]))?.title).toBe("Client");
  });

  it("ignores empty next_action", () => {
    const empty = note({ title: "Empty", priority: "urgent", nextAction: "" });
    const real = note({ title: "Real", priority: "high", nextAction: "Do work" });
    expect(chooseNextBestAction(vault([empty, real]))?.title).toBe("Real");
  });
});
