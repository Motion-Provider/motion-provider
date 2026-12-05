import { compile } from "tailwindcss";
import theme from "tailwindcss/theme.css";

export async function compileUtilities(key: string) {
  const classes: string[] = JSON.parse(key);
  if (
    key.length > 80_000 ||
    classes.length > 2400 ||
    classes.some((name) => name.length > 2048)
  ) {
    throw new Error("Too many utility classes.");
  }

  // Tailwind accumulates candidates across builds, so start fresh for each project.
  const compiler = await compile(`${theme}\n@tailwind utilities;`);
  return compiler.build(classes);
}
