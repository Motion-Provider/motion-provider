import { Disclosure, Sheet } from "@heroui/react";
import { ChevronDownIcon, MenuIcon } from "lucide-react";
import NextLink from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import {
  faqLink,
  githubUrl,
  homeLink,
  type MegaMenuColumns,
  navigationMenus,
} from "@/constants/navigation.data";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { fontPrimary, fontSecondary } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import { Scales } from "./container";
import { GithubStar } from "./github-star";
import { GithubIcon } from "./icons/github-icon";
import Logo from "./logo";
import { MegaMenuContent, NavLinkArrow } from "./mega-menu-content";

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
        "group relative flex w-fit items-center gap-3 rounded-md",
        "text-foreground no-underline",
        "transition-opacity duration-200 hover:opacity-70",
        "motion-reduce:transition-none",
        FOCUS_RING,
      )}
      href={homeLink.href}
    >
      <Logo className="size-12" />
      <NavLinkArrow className="absolute top-0 left-full" />
    </NextLink>
  );
}

function DesktopMegaMenu({
  label,
  columns,
  isOpen,
  onOpenChange,
}: {
  label: string;
  columns: MegaMenuColumns;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const itemRef = useRef<HTMLLIElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!isOpen) return;

    const mobile = window.matchMedia("(width < 48rem)");
    const closeOnMobile = ({ matches }: MediaQueryListEvent) => {
      if (matches) onOpenChange(false);
    };
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !itemRef.current?.contains(event.target)
      ) {
        onOpenChange(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;

      if (itemRef.current?.contains(document.activeElement)) {
        triggerRef.current?.focus();
      }
      onOpenChange(false);
    };

    mobile.addEventListener("change", closeOnMobile);
    document.addEventListener("pointerdown", closeOnOutsidePress);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      mobile.removeEventListener("change", closeOnMobile);
      document.removeEventListener("pointerdown", closeOnOutsidePress);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen, onOpenChange]);

  return (
    <li
      ref={itemRef}
      className="flex h-full items-center"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          onOpenChange(false);
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") onOpenChange(true);
      }}
      onPointerLeave={(event) => {
        if (
          event.pointerType === "mouse" &&
          !event.currentTarget.querySelector(":focus-visible")
        ) {
          onOpenChange(false);
        }
      }}
    >
      <button
        ref={triggerRef}
        aria-controls={panelId}
        aria-expanded={isOpen}
        className={cn(
          NAV_LINK,
          "group inline-flex cursor-pointer items-center gap-1 rounded-sm py-1 text-[11px] aria-expanded:text-foreground",
        )}
        onClick={() => onOpenChange(!isOpen)}
        type="button"
      >
        {label}
        <ChevronDownIcon
          aria-hidden="true"
          className="size-3.5 transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
        />
      </button>
      <div
        className="absolute top-full left-1/2 w-full max-w-[50rem] -translate-x-1/2 pt-2"
        hidden={!isOpen}
        id={panelId}
      >
        <div className="max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-3xl border border-border bg-linear-to-br from-surface to-background p-5 font-primary shadow-xl lg:p-6">
          <MegaMenuContent
            columns={columns}
            onNavigate={() => onOpenChange(false)}
          />
        </div>
      </div>
    </li>
  );
}

function DesktopNav() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  return (
    <nav aria-label="Main navigation" className="hidden h-full md:block">
      <ul className="flex h-full items-center gap-6">
        {navigationMenus.map(({ label, columns }) => (
          <DesktopMegaMenu
            key={label}
            label={label}
            columns={columns}
            isOpen={openMenu === label}
            onOpenChange={(isOpen) =>
              setOpenMenu((current) =>
                isOpen ? label : current === label ? null : current,
              )
            }
          />
        ))}
        <li>
          <NextLink
            className={cn(
              NAV_LINK,
              "group inline-flex items-center gap-1 rounded-sm py-1 text-[11px]",
            )}
            href={faqLink.href}
          >
            {faqLink.label}
            <NavLinkArrow />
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
                      {navigationMenus.map(({ label, columns }) => (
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
                                  columns={columns}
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
                            "group flex min-h-12 items-center gap-1 text-xs",
                          )}
                          href={faqLink.href}
                          onClick={close}
                        >
                          {faqLink.label}
                          <NavLinkArrow />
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
        "group gap-2 sm:w-auto sm:px-4 md:h-9",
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
      <NavLinkArrow className="absolute top-0 right-0" />
    </NextLink>
  );
}

export function Navbar() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-999 px-4 pt-3 sm:px-6">
      <div className="pointer-events-auto relative isolate mx-auto w-full max-w-7xl">
        <Scales className="pointer-events-none -z-10 rounded-3xl backdrop-blur-md" />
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
