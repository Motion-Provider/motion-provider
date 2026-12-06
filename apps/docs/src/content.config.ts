import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const docs = defineCollection({
  loader: glob({
    pattern: ["**/*.{md,mdx}", "!**/_*", "!examples/**"],

    base: "../../docs",
  }),
  type: "content_layer",
  schema: z
    .object({
      title: z.string().min(1),
      status: z.literal("beta").optional(),
      description: z.string().max(200).default(""),
      order: z.number().int().nonnegative().default(1000),
      draft: z.boolean().default(false),
      tutorial: z
        .object({
          difficulty: z.number().int().min(1).max(10),
          outcome: z.string().trim().min(1),
        })
        .optional(),
    })
    .strict(),
});

export const collections = { docs };
