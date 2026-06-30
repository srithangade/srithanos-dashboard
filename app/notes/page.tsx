import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { SetupState } from "@/components/SetupState";
import { getVaultData } from "@/lib/data/getDataSource";

export const dynamic = "force-dynamic";

const filters: Record<string, (note: { type: string; path: string; status: string; title: string }) => boolean> = {
  clients: (note) => note.type === "client",
  "potential-clients": (note) => note.type === "lead",
  college: (note) => note.path.startsWith("05 College/"),
  builds: (note) => note.type === "project" || note.path.startsWith("02 Projects/"),
  evidence: (note) => /proof|evidence|claim/i.test(`${note.type} ${note.path} ${note.title}`),
  system: (note) => note.path.startsWith("_System/") || note.type === "system" || note.type === "qa",
  "needs-review": (note) => /review|verify|waiting/i.test(`${note.status} ${note.title}`),
};

function matches(note: { title: string; path: string; excerpt: string; type: string; status: string }, q: string) {
  const text = `${note.title} ${note.path} ${note.excerpt} ${note.type} ${note.status}`.toLowerCase();
  return text.includes(q.toLowerCase());
}

export default async function NotesPage({ searchParams }: { searchParams: Promise<{ q?: string; view?: string }> }) {
  const data = await getVaultData();
  if (!data.config.isConfigured) return <SetupState message={data.config.setupMessage} />;
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const view = params.view?.trim() ?? "";
  const filter = filters[view];
  const notes = data.notes
    .filter((note) => (!q || matches(note, q)) && (!filter || filter(note)))
    .slice(0, 250);

  return (
    <>
      <PageHeader title="Notes" description="This is the raw note browser. Most daily work should happen from Home." />
      <div className="mb-5 rounded-lg border bg-blue-50 p-4 text-sm text-blue-950">Power-user view. Use this when you need to find a specific file.</div>
      <form className="mb-5 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search title, path, summary" className="h-10 rounded-md border bg-card px-3 text-sm outline-none" />
        <button className="h-10 rounded-md border bg-card px-3 text-sm" type="submit">Search</button>
      </form>
      <div className="mb-5 flex flex-wrap gap-2">
        {[
          ["Clients", "clients"],
          ["Potential Clients", "potential-clients"],
          ["College", "college"],
          ["Builds", "builds"],
          ["Evidence", "evidence"],
          ["System", "system"],
          ["Needs review", "needs-review"],
        ].map(([label, id]) => <Link key={id} href={`/notes?view=${id}`} className="rounded-md border bg-card px-3 py-2 text-sm hover:bg-accent">{label}</Link>)}
      </div>
      <div className="overflow-hidden rounded-lg border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Note</th>
              <th className="px-4 py-3">Kind</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Next step</th>
            </tr>
          </thead>
          <tbody>
            {notes.map((note) => (
              <tr key={note.path} className="border-b last:border-0">
                <td className="px-4 py-3">
                  <Link href={`/note/${note.path}`} className="font-medium hover:underline">{note.title}</Link>
                  <p className="mt-1 text-xs text-muted-foreground">{note.path}</p>
                </td>
                <td className="px-4 py-3">{note.type || "note"}</td>
                <td className="px-4 py-3">{note.status || "-"}</td>
                <td className="max-w-md px-4 py-3 text-muted-foreground">{note.nextAction || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
