import type { ProjectItem } from "../legacy/features/landing/components/featured-models/types";

type ApiProject = {
  id: string; department: string; titleEn: string; titleFa: string;
  categoryEn: string; categoryFa: string; descriptionEn: string; descriptionFa: string;
  imageUrl: string; accentColor: string; projectUrl?: string;
  year?: string; client?: string; techStack?: string[];
  metrics?: ProjectItem["metrics"];
};

export async function getPublishedProjects(): Promise<ProjectItem[] | null> {
  const base = process.env.API_INTERNAL_URL ?? "http://127.0.0.1:8080";
  try {
    const response = await fetch(new URL("/api/projects", base), {
      cache: "no-store", signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return null;
    const data: unknown = await response.json();
    if (!Array.isArray(data)) return null;
    return (data as ApiProject[]).map(p => ({
      id:p.id, department:p.department, titleEn:p.titleEn, titleFa:p.titleFa,
      categoryEn:p.categoryEn, categoryFa:p.categoryFa, descEn:p.descriptionEn, descFa:p.descriptionFa,
      image:p.imageUrl, accentColor:p.accentColor, link:p.projectUrl || "#project",
      year:p.year || undefined, client:p.client || undefined, techStack:p.techStack || [],
      metrics:p.metrics || [],
    }));
  } catch { return null; }
}

// This setting is off unless the local preview explicitly enables it.
export function allowPreviewDemoProjects(): boolean {
  return process.env.NEXT_PREVIEW_DEMO_PROJECTS === "true";
}
