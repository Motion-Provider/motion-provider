import { Button, buttonVariants, Card, cn } from "@heroui/react";
import { ArrowUpRight, CheckCheck } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";

type CardAction =
  | { href: string; onNavigate: () => void }
  | { onPress: () => void };

export function NavigationCard({
  title,
  description,
  image,
  current,
  label,
  action,
  isIsland,
}: {
  title: string;
  description: string;
  image: string | StaticImageData;
  current: boolean;
  label: string;
  action: CardAction;
  isIsland?: boolean;
}) {
  const variant = current ? "primary" : "outline";
  const className = cn("w-full rounded-md", !current && "flex-row-reverse");
  const Icon = current ? CheckCheck : ArrowUpRight;

  const content = (
    <>
      <Icon size={15} aria-hidden />
      {label}
    </>
  );

  return (
    <Card className="mp-panel group relative h-fit min-h-72 rounded-2xl bg-[#100a08]">
      <Image
        src={image}
        alt=""
        fill
        sizes="(min-width: 1280px) 340px, (min-width: 640px) 50vw, 100vw"
        className={cn(
          "size-full object-top",
          isIsland ? "object-cover" : "object-contain",
        )}
      />
      <div className="pointer-events-none absolute inset-0 z-10 bg-linear-to-b from-transparent from-55% to-[#100a08] transition-[backdrop-filter] duration-200 md:backdrop-blur-xs md:group-hover:backdrop-blur-none" />
      <div className="z-20 mt-auto">
        <div className="p-4">
          <h2 className="text-lg font-semibold tracking-tighter text-white">
            {title}
          </h2>
          <p className="text-xs leading-relaxed text-neutral-300">
            {description}
          </p>
        </div>
        <div className="px-4 pb-4">
          {"href" in action ? (
            <Link
              href={action.href}
              onNavigate={action.onNavigate}
              prefetch={false}
              aria-current={current ? "page" : undefined}
              className={buttonVariants({ variant, size: "md", className })}
            >
              {content}
            </Link>
          ) : (
            <Button
              variant={variant}
              size="md"
              className={className}
              onPress={action.onPress}
            >
              {content}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

export const navigationCardGrid = "grid gap-3 sm:grid-cols-2 xl:grid-cols-3";
