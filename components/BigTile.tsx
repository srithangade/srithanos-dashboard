import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function BigTile({
  icon,
  title,
  subtitle,
  href,
  button,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  href: string;
  button: string;
}) {
  return (
    <Card className="min-h-48">
      <CardContent className="flex h-full flex-col justify-between p-6">
        <div>
          <div className="mb-4 inline-flex rounded-lg bg-muted p-3">{icon}</div>
          <h2 className="text-xl font-semibold">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{subtitle}</p>
        </div>
        <ButtonLink href={href} variant="secondary" className="mt-6 w-fit">{button}</ButtonLink>
      </CardContent>
    </Card>
  );
}
