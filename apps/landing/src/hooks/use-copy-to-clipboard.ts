import { useState } from "react";

type UseCopyToClipboardReturn = readonly [
  result: { value: string; copied: boolean } | null,
  copyToClipboard: (value: string) => Promise<void>,
];

function legacyCopy(text: string): boolean {
  const activeElement = document.activeElement;
  const tempTextArea = document.createElement("textarea");
  tempTextArea.value = text;
  tempTextArea.setAttribute("readonly", "");
  tempTextArea.style.position = "fixed";
  tempTextArea.style.opacity = "0";
  document.body.appendChild(tempTextArea);
  tempTextArea.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    tempTextArea.remove();
    if (activeElement instanceof HTMLElement)
      activeElement.focus({ preventScroll: true });
  }
}

export function useCopyToClipboard(): UseCopyToClipboardReturn {
  const [state, setState] = useState<UseCopyToClipboardReturn[0]>(null);

  const copyToClipboard = async (value: string): Promise<void> => {
    let copied: boolean;

    if (typeof navigator.clipboard?.writeText === "function") {
      try {
        await navigator.clipboard.writeText(value);
        copied = true;
      } catch {
        copied = legacyCopy(value);
      }
    } else {
      copied = legacyCopy(value);
    }

    setState({ value, copied });
  };

  return [state, copyToClipboard] as const;
}
