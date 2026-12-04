import { rmSync } from "node:fs";

// TypeScript leaves emitted files behind when their sources are removed.
rmSync(new URL("../dist", import.meta.url), { force: true, recursive: true });
