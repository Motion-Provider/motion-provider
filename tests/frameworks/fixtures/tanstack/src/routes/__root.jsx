import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";

function Document({ children }) {
  return (
    <html lang="en">
      {/* biome-ignore lint/style/noHeadElement: TanStack Start renders the document shell here. */}
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

export const Route = createRootRoute({
  head: () => ({ meta: [{ title: "Motion Provider TanStack Start fixture" }] }),
  shellComponent: Document,
});
