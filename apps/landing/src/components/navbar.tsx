import { Disclosure, Popover, Sheet } from "@heroui/react";
import { ChevronDownIcon, MenuIcon } from "lucide-react";
import NextLink from "next/link";
import { useEffect, useState } from "react";
import {
  faqLink,
  githubUrl,
  homeLink,
  type MegaMenuGroup,
  navigationMenus,
} from "@/constants/navigation.data";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { fontPrimary, fontSecondary } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import { Scales } from "./container";
import { GithubStar } from "./github-star";
import { GithubIcon } from "./icons/github-icon";
import Logo from "./logo";
import { MegaMenuContent } from "./mega-menu-content";

const FOCUS_RING = cn(
  "focus-visible:outline-none",
  "focus-visible:ring-2 focus-visible:ring-focus",
  "focus-visible:ring-offset-2 focus-visible:ring-offset-background",
);

const OUTLINE_BUTTON = cn(
  "flex size-10 items-center justify-center rounded-md",
  "md:border-1 border-0 border-foreground/20",
  "text-foreground/70 no-underline",
  "transition-colors duration-200",
  "hover:border-foreground/50 hover:text-foreground",
  "motion-reduce:transition-none",
);

const NAV_LINK = cn(
  "font-primary uppercase tracking-widest",
  "text-foreground/70 no-underline",
  "transition-colors duration-200 hover:text-foreground",
  "motion-reduce:transition-none",
  FOCUS_RING,
);

function Brand() {
  return (
    <NextLink
      aria-label="Motion Provider home"
      className={cn(
        "flex w-fit items-center gap-3 rounded-md",
        "text-foreground no-underline",
        "transition-opacity duration-200 hover:opacity-70",
        "motion-reduce:transition-none",
        FOCUS_RING,
      )}
      href={homeLink.href}
    >
      <Logo className="size-12" />
    </NextLink>
  );
}

function DesktopMegaMenu({
  label,
  groups,
}: {
  label: string;
  groups: readonly MegaMenuGroup[];
}) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const mobile = window.matchMedia("(width < 48rem)");
    const closeOnMobile = ({ matches }: MediaQueryListEvent) => {
      if (matches) setIsOpen(false);
    };
    mobile.addEventListener("change", closeOnMobile);
    return () => mobile.removeEventListener("change", closeOnMobile);
  }, [isOpen]);

  return (
    <Popover isOpen={isOpen} onOpenChange={setIsOpen}>
      <Popover.Trigger<"button">
        render={(props) => <button {...props} type="button" />}
        className={cn(
          NAV_LINK,
          "group inline-flex items-center gap-1 rounded-sm py-1 text-[11px] aria-expanded:text-foreground",
        )}
      >
        {label}
        <ChevronDownIcon
          aria-hidden="true"
          className="size-3.5 transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
        />
      </Popover.Trigger>
      <Popover.Content
        placement="bottom"
        offset={24}
        containerPadding={24}
        className={cn(
          fontPrimary.variable,
          fontSecondary.variable,
          "z-1000 w-[min(50rem,calc(100vw-3rem))] overflow-y-auto overscroll-contain",
          "rounded-3xl border border-border bg-linear-to-br from-surface to-background font-primary shadow-xl",
          "motion-reduce:animate-none!",
        )}
      >
        <Popover.Dialog aria-label={label} className="p-5 lg:p-6">
          <MegaMenuContent
            groups={groups}
            onNavigate={() => setIsOpen(false)}
          />
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}

function DesktopNav() {
  return (
    <nav aria-label="Main navigation" className="hidden md:block">
      <ul className="flex items-center gap-6">
        {navigationMenus.map(({ label, groups }) => (
          <li key={label}>
            <DesktopMegaMenu label={label} groups={groups} />
          </li>
        ))}
        <li>
          <NextLink
            className={cn(NAV_LINK, "block rounded-sm py-1 text-[11px]")}
            href={faqLink.href}
          >
            {faqLink.label}
          </NextLink>
        </li>
      </ul>
    </nav>
  );
}

function MobileMenu() {
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);

  if (!isMobile && isOpen) setIsOpen(false);

  const close = () => setIsOpen(false);

  return (
    <>
      <button
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label="Open navigation menu"
        className={cn(OUTLINE_BUTTON, "cursor-pointer md:hidden", FOCUS_RING)}
        onClick={() => setIsOpen(true)}
        type="button"
      >
        <MenuIcon aria-hidden="true" className="size-4.5" />
      </button>

      {isMobile && (
        <Sheet isOpen={isOpen} onOpenChange={setIsOpen} placement="left">
          <Sheet.Backdrop variant="blur">
            <Sheet.Content className="w-[min(20rem,85vw)]">
              <Sheet.Dialog
                aria-label="Navigation menu"
                className={cn(
                  "glass bg-background/90! font-primary",
                  fontPrimary.variable,
                  fontSecondary.variable,
                )}
              >
                <Sheet.Header>
                  <Sheet.Heading className="flex items-center gap-3 text-sm font-semibold uppercase tracking-tight">
                    <Logo />
                  </Sheet.Heading>
                </Sheet.Header>
                <Sheet.Body>
                  <nav aria-label="Main navigation">
                    <ul className="flex flex-col">
                      {navigationMenus.map(({ label, groups }) => (
                        <li
                          className="border-b border-foreground/10"
                          key={label}
                        >
                          <Disclosure>
                            <Disclosure.Heading>
                              <Disclosure.Trigger
                                className={cn(
                                  NAV_LINK,
                                  "flex min-h-12 w-full items-center justify-between rounded-sm text-xs",
                                )}
                              >
                                {label}
                                <Disclosure.Indicator />
                              </Disclosure.Trigger>
                            </Disclosure.Heading>
                            <Disclosure.Content>
                              <Disclosure.Body className="px-0! pt-2! pb-4!">
                                <MegaMenuContent
                                  groups={groups}
                                  onNavigate={close}
                                />
                              </Disclosure.Body>
                            </Disclosure.Content>
                          </Disclosure>
                        </li>
                      ))}
                      <li>
                        <NextLink
                          className={cn(
                            NAV_LINK,
                            "flex min-h-12 items-center text-xs",
                          )}
                          href={faqLink.href}
                          onClick={close}
                        >
                          {faqLink.label}
                        </NextLink>
                      </li>
                    </ul>
                  </nav>
                </Sheet.Body>
                <Sheet.CloseTrigger />
              </Sheet.Dialog>
            </Sheet.Content>
          </Sheet.Backdrop>
        </Sheet>
      )}
    </>
  );
}

function GithubLink() {
  const isMobile = useIsMobile();

  return (
    <NextLink
      aria-label="Motion Provider on GitHub"
      className={cn(
        OUTLINE_BUTTON,
        "gap-2 sm:w-auto sm:px-4 md:h-9",
        "font-mono text-xs uppercase tracking-widest relative",
        FOCUS_RING,
      )}
      href={githubUrl}
      rel="noreferrer"
      target="_blank"
    >
      <GithubIcon />
      <span className="hidden sm:inline">GitHub</span>
      {!isMobile && <GithubStar />}
    </NextLink>
  );
}

export function Navbar() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-999 px-4 pt-3 sm:px-6">
      <div
        className={cn(
          "pointer-events-auto relative isolate mx-auto w-full max-w-7xl",
          "overflow-hidden rounded-3xl",
          "backdrop-blur-md",
        )}
      >
        <Scales className="pointer-events-none -z-10" />
        <div
          className={cn(
            "grid grid-cols-[1fr_auto] items-center md:grid-cols-[1fr_auto_1fr]",
            "h-14 px-4 md:h-16 md:px-6",
          )}
        >
          <Brand />
          <DesktopNav />
          <div className="flex items-center gap-2 justify-self-end">
            <GithubLink />
            <MobileMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
