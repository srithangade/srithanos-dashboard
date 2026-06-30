import "server-only";

import { readVault } from "@/lib/vault/readVault";
import { actionQueue, clients, college, leads, noteByPath, outreachItems, projects, proof, systemHealth } from "@/lib/vault/queries";
import type { DashboardDataSource } from "./types";

async function data() {
  return readVault();
}

export const localVaultSource: DashboardDataSource = {
  kind: "local-vault",
  async getAllNotes() {
    return (await data()).notes;
  },
  getDashboardData: data,
  getTodayData: data,
  async getActions() {
    return actionQueue(await data());
  },
  async getClients() {
    return clients(await data());
  },
  async getLeads() {
    return leads(await data());
  },
  async getMessages() {
    return outreachItems(await data());
  },
  async getProjects() {
    return projects(await data());
  },
  async getCollege() {
    return college(await data());
  },
  async getEvidence() {
    return proof(await data());
  },
  async getSystemHealth() {
    return systemHealth(await data());
  },
  async getNoteByPath(path) {
    return noteByPath(await data(), path);
  },
};
