import { Card } from "@heroui/react";
import { ArrowUpRightIcon } from "lucide-react";
import Image from "next/image";
import type {
  MegaMenuColumns,
  MegaMenuGroup,
} from "@/constants/navigation.data";
import { cn } from "@/lib/utils";

export function NavLinkArrow({ className }: { className?: string }) {
  return (
    <ArrowUpRightIcon
      aria-hidden="true"
      className={cn(
        "size-3.5 shrink-0 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
        className,
      )}
    />
  );
}

function MegaMenuColumn({
  groups,
  onNavigate,
}: {
  groups: readonly MegaMenuGroup[];
  onNavigate: () => void;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-5">
      {groups.map(({ title, links }) => (
        <section key={title} className="min-w-0">
          <h2 className="px-2 font-secondary text-[11px] font-medium uppercase tracking-widest text-muted">
            {title}
          </h2>
          <ul className="mt-2 grid gap-1.5">
            {links.map(({ label, href, description, artwork }) => (
              <li key={href}>
                <a
                  className={cn(
                    "group block rounded-lg no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                    artwork
                      ? "rounded-2xl"
                      : "px-2 py-2 hover:bg-surface-secondary/70",
                  )}
                  href={href}
                  rel="noreferrer"
                  target="_blank"
                  onClick={onNavigate}
                >
                  {artwork ? (
                    <Card className="relative isolate min-h-23 justify-center overflow-hidden rounded-2xl border border-border bg-background/70 p-3.5 transition-colors group-hover:border-accent/50 motion-reduce:transition-none md:min-h-27 md:p-4">
                      <Image
                        src={artwork}
                        alt=""
                        className="pointer-events-none absolute inset-y-0 right-0 -z-10 h-full w-[56%] mask-[linear-gradient(to_right,transparent,black_60%)] object-cover object-center opacity-85"
                      />
                      <Card.Header className="w-[52%] gap-1">
                        <Card.Title className="flex items-center gap-1.5 text-sm font-semibold tracking-tight text-foreground">
                          {label}
                          <NavLinkArrow />
                        </Card.Title>
                        <Card.Description className="text-xs leading-snug text-muted">
                          {description}
                        </Card.Description>
                      </Card.Header>
                    </Card>
                  ) : (
                    <>
                      <p className="flex items-center gap-1.5 text-sm font-semibold tracking-tight text-foreground group-hover:text-accent">
                        {label}
                        <NavLinkArrow />
                      </p>
                      {description && (
                        <p className="mt-0.5 text-xs leading-relaxed text-muted">
                          {description}
                        </p>
                      )}
                    </>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function MegaMenuContent({
  columns,
  onNavigate,
}: {
  columns: MegaMenuColumns;
  onNavigate: () => void;
}) {
  return (
    <div className="grid min-w-0 gap-5 md:grid-cols-2 md:gap-7">
      <MegaMenuColumn groups={columns.primary} onNavigate={onNavigate} />
      <MegaMenuColumn groups={columns.secondary} onNavigate={onNavigate} />
    </div>
  );
}
