import Logo from "@assets/brand-lockup.png";
import { BookOpen } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import type { IslandId } from "@/features/islands/island-config";
import { IslandsModal } from "@/features/islands/islands-modal";

export function PlaygroundHeader({
  children,
  island,
}: {
  children?: ReactNode;
  island?: IslandId;
}) {
  return (
    <header className="lg:col-start-2 lg:row-start-1">
      <nav
        aria-label="Primary"
        className="mp-glass flex h-13 items-center justify-between gap-1 rounded-full px-1.5 min-[360px]:gap-2 min-[360px]:px-2.5 sm:pr-3 sm:pl-6"
      >
        <Link
          href="/"
          className="shrink-0 rounded-md in-data-[theme=light]:bg-neutral-800"
        >
          <Image
            src={Logo}
            loading="eager"
            alt="Motion Provider Logo"
            className="my-auto h-auto w-16 shrink-0 min-[360px]:w-21 min-[460px]:w-27"
            height={144}
            width={432}
            sizes="(min-width: 460px) 108px, (min-width: 360px) 84px, 64px"
          />
        </Link>
        <div>
          {children}
          <IslandsModal current={island} />
        </div>
        <div className="flex shrink-0 items-center gap-0.5 min-[360px]:gap-1 sm:gap-1.5">
          <a
            href="https://docs.motionprovider.dev"
            target="_blank"
            rel="noreferrer"
            aria-label="Docs"
            className="grid size-7 place-items-center rounded-full text-muted transition-colors hover:bg-default hover:text-foreground min-[400px]:size-9"
          >
            <BookOpen size={16} strokeWidth={1.65} aria-hidden />
          </a>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
