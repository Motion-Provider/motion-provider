import { Button } from "@heroui/react";
import { CheckCheckIcon, CopyIcon } from "lucide-react";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";

const npm = "npm i motion-provider";

export function InstallCommand() {
  const [state, copyCode] = useCopyToClipboard();
  const result = state?.value === npm ? state : null;

  return (
    <div className="mt-4 flex max-w-full flex-wrap items-center justify-center gap-2">
      <Button
        aria-label={`Copy ${npm}`}
        onPress={() => copyCode(npm)}
        variant="primary"
        className="max-w-full gap-3 rounded-full px-5 font-secondary sm:px-6"
      >
        {npm}
        {result?.copied ? (
          <CheckCheckIcon aria-hidden="true" className="size-4" />
        ) : (
          <CopyIcon aria-hidden="true" className="size-4" />
        )}
      </Button>

      <span
        role="status"
        className={
          result?.copied === false ? "basis-full text-xs text-muted" : "sr-only"
        }
      >
        {result && (result.copied ? "Copied 🎉" : "Copy failed ❌")}
      </span>
    </div>
  );
}
