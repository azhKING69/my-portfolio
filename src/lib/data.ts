import { cacheLife, cacheTag } from "next/cache";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  contactMessages,
  educationItems,
  experiences,
  posts,
  projects,
  resumeAssets,
  resumeDocuments,
  shelfItems,
  siteProfile,
  skillGroups,
  updates,
} from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import {
  buildDefaultResumeData,
  parseResumeSections,
  type ResumeDocumentData,
} from "@/lib/resume-types";
import { safeJsonParse } from "@/lib/utils";

export interface ProjectMetric {
  label: string;
  value: string;
}

export async function getSiteProfile() {
  "use cache";
  cacheTag("portfolio");
  cacheLife("minutes");

  await ensureSeeded();
  const rows = await db.select().from(siteProfile).where(eq(siteProfile.id, 1));
  return rows[0] ?? null;
}

export async function getExperiences() {
  "use cache";
  cacheTag("portfolio");
  cacheLife("minutes");

  await ensureSeeded();
  const rows = await db
    .select()
    .from(experiences)
    .orderBy(asc(experiences.sortOrder), desc(experiences.id));

  return rows.map((row) => ({
    ...row,
    highlightsList: safeJsonParse<string[]>(row.highlights, []),
    techList: safeJsonParse<string[]>(row.techStack, []),
  }));
}

export async function getExperienceById(id: number) {
  "use cache";
  cacheTag("portfolio");
  cacheLife("minutes");

  await ensureSeeded();
  const rows = await db
    .select()
    .from(experiences)
    .where(eq(experiences.id, id));
  const row = rows[0];
  if (!row) return null;

  return {
    ...row,
    highlightsList: safeJsonParse<string[]>(row.highlights, []),
    techList: safeJsonParse<string[]>(row.techStack, []),
  };
}

export async function getProjects() {
  "use cache";
  cacheTag("portfolio");
  cacheLife("minutes");

  await ensureSeeded();
  const rows = await db
    .select()
    .from(projects)
    .orderBy(asc(projects.sortOrder), desc(projects.createdAt));

  return rows.map((row) => ({
    ...row,
    techList: safeJsonParse<string[]>(row.techStack, []),
    metricsList: safeJsonParse<ProjectMetric[]>(row.metrics, []),
  }));
}

export async function getProjectBySlug(slug: string) {
  "use cache";
  cacheTag("portfolio");
  cacheLife("minutes");

  await ensureSeeded();
  const rows = await db.select().from(projects).where(eq(projects.slug, slug));
  const row = rows[0];
  if (!row) return null;

  return {
    ...row,
    techList: safeJsonParse<string[]>(row.techStack, []),
    metricsList: safeJsonParse<ProjectMetric[]>(row.metrics, []),
  };
}

export async function getPublishedPosts() {
  "use cache";
  cacheTag("portfolio");
  cacheLife("minutes");

  await ensureSeeded();
  const rows = await db
    .select()
    .from(posts)
    .where(eq(posts.published, true))
    .orderBy(desc(posts.publishedAt), desc(posts.createdAt));

  return rows.map((row) => ({
    ...row,
    tagsList: safeJsonParse<string[]>(row.tags, []),
  }));
}

export async function getPostBySlug(slug: string) {
  "use cache";
  cacheTag("portfolio");
  cacheLife("minutes");

  await ensureSeeded();
  const rows = await db.select().from(posts).where(eq(posts.slug, slug));
  const row = rows[0];
  if (!row) return null;

  return {
    ...row,
    tagsList: safeJsonParse<string[]>(row.tags, []),
  };
}

export async function getUpdates() {
  "use cache";
  cacheTag("portfolio");
  cacheLife("minutes");

  await ensureSeeded();
  return db
    .select()
    .from(updates)
    .orderBy(desc(updates.pinned), desc(updates.createdAt));
}

export async function getShelfItems() {
  "use cache";
  cacheTag("portfolio");
  cacheLife("minutes");

  await ensureSeeded();
  return db
    .select()
    .from(shelfItems)
    .orderBy(asc(shelfItems.sortOrder), asc(shelfItems.id));
}

export async function getEducationItems() {
  "use cache";
  cacheTag("portfolio");
  cacheLife("minutes");

  await ensureSeeded();
  return db
    .select()
    .from(educationItems)
    .orderBy(asc(educationItems.sortOrder), asc(educationItems.id));
}

export async function getSkillGroups() {
  "use cache";
  cacheTag("portfolio");
  cacheLife("minutes");

  await ensureSeeded();
  return db
    .select()
    .from(skillGroups)
    .orderBy(asc(skillGroups.sortOrder), asc(skillGroups.id));
}

export async function getCommandSearchIndex() {
  "use cache";
  cacheTag("portfolio");
  cacheLife("minutes");

  const [profile, allProjects, allPosts, allUpdates] = await Promise.all([
    getSiteProfile(),
    getProjects(),
    getPublishedPosts(),
    getUpdates(),
  ]);

  return {
    email: profile?.email ?? "",
    linkedinUrl: profile?.linkedinUrl ?? "",
    githubUrl: profile?.githubUrl ?? "",
    projects: allProjects.map((p) => ({
      slug: p.slug,
      title: p.title,
      category: p.category,
    })),
    posts: allPosts.map((p) => ({
      slug: p.slug,
      title: p.title,
      tags: p.tagsList,
    })),
    updates: allUpdates.slice(0, 6).map((u) => ({
      id: u.id,
      title: u.title ?? u.content.slice(0, 60),
      category: u.category,
    })),
  };
}

// Uncached admin reads (always used inside authenticated server routes / Suspense)
export async function getAdminSnapshot() {
  await ensureSeeded();
  const [
    profileRows,
    allExp,
    allProj,
    allPosts,
    allUpdates,
    allShelf,
    allEducation,
    allSkills,
    messages,
    resumeAssetRows,
    resumeDocRows,
  ] = await Promise.all([
    db.select().from(siteProfile).where(eq(siteProfile.id, 1)),
    db.select().from(experiences).orderBy(asc(experiences.sortOrder)),
    db.select().from(projects).orderBy(asc(projects.sortOrder)),
    db.select().from(posts).orderBy(desc(posts.updatedAt)),
    db.select().from(updates).orderBy(desc(updates.createdAt)),
    db.select().from(shelfItems).orderBy(asc(shelfItems.sortOrder)),
    db.select().from(educationItems).orderBy(asc(educationItems.sortOrder)),
    db.select().from(skillGroups).orderBy(asc(skillGroups.sortOrder)),
    db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)),
    db.select({ id: resumeAssets.id }).from(resumeAssets).where(eq(resumeAssets.id, 1)),
    db.select().from(resumeDocuments).where(eq(resumeDocuments.id, 1)),
  ]);

  const savedDoc = resumeDocRows[0];
  const resumeDocument: ResumeDocumentData = savedDoc
    ? {
        fullName: savedDoc.fullName,
        subtitle: savedDoc.subtitle,
        contactLine: savedDoc.contactLine,
        summary: savedDoc.summary,
        sections: parseResumeSections(savedDoc.sectionsJson),
      }
    : buildDefaultResumeData({
        profile: profileRows[0] ?? null,
        experiences: allExp,
        projects: allProj,
        education: allEducation,
        skills: allSkills,
        shelf: allShelf,
      });

  return {
    profile: profileRows[0] ?? null,
    experiences: allExp,
    projects: allProj,
    posts: allPosts,
    updates: allUpdates,
    shelfItems: allShelf,
    educationItems: allEducation,
    skillGroups: allSkills,
    messages,
    hasCustomResume: resumeAssetRows.length > 0,
    resumeDocument,
  };
}

export async function getResumeDocument(): Promise<ResumeDocumentData> {
  "use cache";
  cacheTag("portfolio");
  cacheLife("minutes");

  await ensureSeeded();
  const rows = await db
    .select()
    .from(resumeDocuments)
    .where(eq(resumeDocuments.id, 1));

  if (rows[0]) {
    return {
      fullName: rows[0].fullName,
      subtitle: rows[0].subtitle,
      contactLine: rows[0].contactLine,
      summary: rows[0].summary,
      sections: parseResumeSections(rows[0].sectionsJson),
    };
  }

  const [profile, experiencesList, projectsList, educationList, skillsList, shelfList] =
    await Promise.all([
      getSiteProfile(),
      getExperiences(),
      getProjects(),
      getEducationItems(),
      getSkillGroups(),
      getShelfItems(),
    ]);

  return buildDefaultResumeData({
    profile,
    experiences: experiencesList,
    projects: projectsList,
    education: educationList,
    skills: skillsList,
    shelf: shelfList,
  });
}

export async function hasCustomResumeAsset(): Promise<boolean> {
  "use cache";
  cacheTag("portfolio");
  cacheLife("minutes");

  const rows = await db
    .select({ id: resumeAssets.id })
    .from(resumeAssets)
    .where(eq(resumeAssets.id, 1));
  return rows.length > 0;
}

export async function getCustomResumeAsset() {
  const rows = await db
    .select()
    .from(resumeAssets)
    .where(eq(resumeAssets.id, 1));
  return rows[0] ?? null;
}
