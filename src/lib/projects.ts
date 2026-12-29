import { getCollection } from "astro:content";

export async function getProjects() {
  return (await getCollection("projects"))
    .filter(project => !project.data.draft)
    .sort((a, b) => a.data.order - b.data.order);
}
