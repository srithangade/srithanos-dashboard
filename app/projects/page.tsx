import { FriendlyCard } from "@/components/FriendlyCard";
import { NoteGrid } from "@/components/NoteGrid";
import { PageHeader } from "@/components/PageHeader";
import { SetupState } from "@/components/SetupState";
import { getVaultData } from "@/lib/data/getDataSource";
import { noteByPath, projects } from "@/lib/vault/queries";
import { noteSummary, pickNote } from "@/lib/vault/friendly";
import { toObsidianUri } from "@/lib/vault/obsidianLinks";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const data = await getVaultData();
  if (!data.config.isConfigured) return <SetupState message={data.config.setupMessage} />;
  const trueProjects = projects(data);
  const venox = pickNote(trueProjects, ["Project - VenoxOS"]) ?? pickNote(trueProjects, ["VenoxOS"]);
  const roadmap = noteByPath(data, "02 Projects/VenoxOS Roadmap.md") ?? pickNote(data.notes, ["VenoxOS Roadmap"]);
  const safety = data.notes.filter((note) => /agent readiness|manual workflow qa|workflow qa/i.test(note.title)).slice(0, 6);
  const featuredPaths = new Set([venox?.path, roadmap?.path].filter(Boolean));
  const otherProjects = trueProjects.filter((note) => !featuredPaths.has(note.path));

  return (
    <>
      <PageHeader title="Builds" description="Systems and projects being built." />
      <section>
        <PageHeader title="Main build" />
        <div className="grid gap-4 lg:grid-cols-2">
          {venox ? <FriendlyCard label="Main build" title={venox.title} summary={noteSummary(venox)} nextAction={venox.nextAction} href={`/note/${venox.path}`} obsidianUri={toObsidianUri(data.config.vaultName, venox.path)} /> : null}
          {roadmap ? <FriendlyCard label="Roadmap" title={roadmap.title} summary={noteSummary(roadmap)} nextAction={roadmap.nextAction} href={`/note/${roadmap.path}`} obsidianUri={toObsidianUri(data.config.vaultName, roadmap.path)} /> : null}
        </div>
      </section>
      <section className="mt-8"><PageHeader title="Safety checks" /><NoteGrid notes={safety} vaultName={data.config.vaultName} empty="No safety check notes found." /></section>
      <section className="mt-8"><PageHeader title="Other projects" /><NoteGrid notes={otherProjects} vaultName={data.config.vaultName} empty="No other true project notes found." /></section>
    </>
  );
}
