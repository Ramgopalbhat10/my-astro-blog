import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

function generateId({ entry }: { entry: string }): string {
  const withoutExt = entry.replace(/\.md$/, "");
  const parts = withoutExt.split("/");
  if (parts[parts.length - 1] === "index") {
    return parts.slice(0, -1).join("/");
  }
  return withoutExt;
}

const work = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/work", generateId }),
  schema: z.object({
    company: z.string(),
    role: z.string(),
    summary: z.string(),
    dateStart: z.coerce.date(),
    dateEnd: z.union([z.coerce.date(), z.string()]),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects", generateId }),
  schema: ({ image }) => z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    order: z.number().default(99),
    draft: z.boolean().optional(),
    demoURL: z.string().optional(),
    repoURL: z.string().optional(),
    platform: z.string().optional(),
    stack: z.array(z.string()).default([]),
    stage: z.enum(["indigo", "plum", "green", "rust"]).default("indigo"),
    device: z.enum(["desktop", "phone"]).default("desktop"),
    screenshots: z.array(z.object({
      src: image(),
      alt: z.string(),
      caption: z.string(),
    })).default([]),
  }),
});

export const collections = { work, projects };
