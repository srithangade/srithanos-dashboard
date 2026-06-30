import Link from "next/link";
import { NoteGrid } from "@/components/NoteGrid";
import { PageHeader } from "@/components/PageHeader";
import { SetupState } from "@/components/SetupState";
import { getVaultData } from "@/lib/data/getDataSource";
import { groupedActions } from "@/lib/vault/queries";

export const dynamic = "force-dynamic";

const filters = [
  ["All", "/actions"],
  ["Money", "/actions?filter=money"],
  ["College", "/actions?filter=college"],
  ["Build", "/actions?filter=build"],
  ["Evidence", "/actions?filter=evidence"],
  ["Waiting on me", "/actions?filter=waiting"],
  ["Waiting on proof", "/actions?filter=evidence"],
];

export default async function ActionsPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const data = await getVaultData();
  if (!data.config.isConfigured) return <SetupState message={data.config.setupMessage} />;
  const params = await searchParams;
  const grouped = groupedActions(data);
  const filter = params.filter ?? "all";
  const filtered = filter === "all" ? grouped.doFirst : grouped[filter as keyof typeof grouped] ?? grouped.doFirst;

  return (
    <>
      <PageHeader title="Things To Do" description="A simple list of what needs attention." />
      <div className="mb-6 flex flex-wrap gap-2">
        {filters.map(([label, href]) => <Link key={label} className="rounded-md border bg-card px-3 py-2 text-sm hover:bg-accent" href={href}>{label}</Link>)}
      </div>

      <section><PageHeader title={filter === "all" ? "Do first" : filters.find(([, href]) => href.includes(filter))?.[0] ?? "Do first"} /><NoteGrid notes={filtered} vaultName={data.config.vaultName} empty="No high-priority tasks found here." /></section>
      <section className="mt-8"><PageHeader title="Money" /><NoteGrid notes={grouped.money} vaultName={data.config.vaultName} empty="No high-priority money tasks." /></section>
      <section className="mt-8"><PageHeader title="College" /><NoteGrid notes={grouped.college} vaultName={data.config.vaultName} empty="No high-priority college tasks." /></section>
      <section className="mt-8"><PageHeader title="Build" /><NoteGrid notes={grouped.build} vaultName={data.config.vaultName} empty="No high-priority build tasks." /></section>
      <section className="mt-8"><PageHeader title="Evidence" /><NoteGrid notes={grouped.evidence} vaultName={data.config.vaultName} empty="No high-priority evidence tasks." /></section>
      <section className="mt-8"><PageHeader title="Do not do yet" description="These need proof, review, or a clearer next step before acting." /><NoteGrid notes={grouped.waiting} vaultName={data.config.vaultName} empty="Nothing is waiting on proof right now." /></section>
    </>
  );
}
