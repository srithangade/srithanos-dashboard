import { ExternalLink } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cleanDisplayText } from "@/lib/utils";

export function FriendlyCard({
  label,
  title,
  summary,
  nextAction,
  href,
  obsidianUri,
  button = "Open",
}: {
  label: string;
  title: string;
  summary?: string;
  nextAction?: string;
  href: string;
  obsidianUri?: string | null;
  button?: string;
}) {
  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <span className="inline-flex w-fit rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-800">{label}</span>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {summary ? <p className="text-sm leading-6 text-muted-foreground">{cleanDisplayText(summary)}</p> : null}
        {nextAction ? <p className="mt-4 text-sm leading-6"><span className="font-medium">Next:</span> {cleanDisplayText(nextAction, 220)}</p> : null}
        <div className="mt-5 flex flex-wrap gap-2">
          <ButtonLink href={href} variant="primary" className="h-10 px-4">{button}</ButtonLink>
          {obsidianUri ? (
            <a className="inline-flex h-10 items-center gap-1 rounded-md px-3 text-sm text-muted-foreground hover:bg-accent hover:text-foreground" href={obsidianUri}>
              <ExternalLink className="h-3.5 w-3.5" /> Open in Obsidian
            </a>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
