import { Button } from "@heroui/react";
import { CheckCheckIcon, CopyIcon } from "lucide-react";
import { useState } from "react";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";

const commands = {
  npm: "npm install motion-provider",
  pnpm: "pnpm add motion-provider",
  Yarn: "yarn add motion-provider",
  Bun: "bun add motion-provider",
};

export function InstallCommand() {
  const [command, setCommand] = useState(commands.npm);
  const [state, copyCode] = useCopyToClipboard();
  const result = state?.value === command ? state : null;

  return (
    <div className="mt-4 flex max-w-full flex-wrap items-center justify-center gap-2">
      <select
        aria-label="Package manager"
        value={command}
        onChange={(event) => setCommand(event.currentTarget.value)}
        className="h-9 rounded-full border border-glass-border bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {Object.entries(commands).map(([manager, installCommand]) => (
          <option key={manager} value={installCommand}>
            {manager}
          </option>
        ))}
      </select>

      <Button
        aria-label={`Copy ${command}`}
        onPress={() => copyCode(command)}
        variant="primary"
        className="max-w-full gap-3 rounded-full px-5 font-secondary sm:px-6"
      >
        {command}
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
        {result &&
          (result.copied ? "Installation command copied" : "Copy failed")}
      </span>
    </div>
  );
}
