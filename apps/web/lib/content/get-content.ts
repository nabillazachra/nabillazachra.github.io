import { fallbackHomeContent, projects } from "./fallback";
import type { HomeContent, Project } from "./types";
import { trackoneProject } from "./trackone-project";
import { nucleusProject } from "./nucleus-project";

const preferredOrder = ["trackone-fleet-management", "workhub-attendance", "ferizy-usability-testing", "jago-last-wish", "onstreet-parking"];
function withTrackOne(items: Project[]): Project[] {
  const others = items.filter(p => p.slug !== trackoneProject.slug);
  const rank = (slug: string) => { const index = preferredOrder.indexOf(slug); return index < 0 ? preferredOrder.length : index; };
  return [trackoneProject, ...others.sort((a,b) => rank(a.slug)-rank(b.slug))];
}
function trackoneHome(content: HomeContent): HomeContent { return {...content, projects: withTrackOne(content.projects)}; }
import { getSanityClient } from "../sanity/client";
import {
  homeQuery,
  projectBySlugQuery,
  projectSlugsQuery,
} from "../sanity/queries";

export async function getHomeContent(): Promise<HomeContent> {
  const client = getSanityClient(false);

  if (!client) return trackoneHome(fallbackHomeContent);

  try {
    const result = await client.fetch<HomeContent>(homeQuery);

    return {
      projects: withTrackOne(result.projects?.length ? result.projects : projects),
      experiences: result.experiences?.length
        ? result.experiences
        : fallbackHomeContent.experiences,
      playground: result.playground?.length
        ? result.playground
        : fallbackHomeContent.playground,
      about: result.about ?? fallbackHomeContent.about,
      settings: result.settings ?? fallbackHomeContent.settings,
    };
  } catch (error) {
    console.error(
      "Sanity homepage query failed; using verified fallback content.",
      error,
    );
    return trackoneHome(fallbackHomeContent);
  }
}

export async function getProject(slug: string): Promise<Project | null> {
  if (slug === trackoneProject.slug) return trackoneProject;
  if (slug === nucleusProject.slug) return nucleusProject;
  const client = getSanityClient(false);

  if (!client) return projects.find((project) => project.slug === slug) ?? null;

  try {
    return await client.fetch<Project | null>(projectBySlugQuery, { slug });
  } catch (error) {
    console.error(`Sanity project query failed for ${slug}.`, error);
    return projects.find((project) => project.slug === slug) ?? null;
  }
}

export async function getProjectSlugs(): Promise<string[]> {
  const client = getSanityClient(false);
  if (!client) return [...new Set([...withTrackOne(projects).map((project) => project.slug), nucleusProject.slug])];

  try {
    const slugs = await client.fetch<string[]>(projectSlugsQuery);
    return [...new Set([trackoneProject.slug, nucleusProject.slug, ...(slugs.length ? slugs : projects.map((project) => project.slug))])];
  } catch {
    return [...new Set([...withTrackOne(projects).map((project) => project.slug), nucleusProject.slug])];
  }
}
