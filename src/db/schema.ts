import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const siteProfile = sqliteTable("site_profile", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  headline: text("headline").notNull(),
  subheadline: text("subheadline").notNull(),
  currentRole: text("current_role").notNull(),
  currentCompany: text("current_company").notNull(),
  location: text("location").notNull(),
  email: text("email").notNull(),
  statusText: text("status_text").notNull(),
  statusActive: integer("status_active", { mode: "boolean" }).notNull().default(true),
  bio: text("bio").notNull(),
  nowContent: text("now_content").notNull(),
  githubUrl: text("github_url").notNull(),
  linkedinUrl: text("linkedin_url").notNull(),
  xUrl: text("x_url").notNull(),
  codeforcesHandle: text("codeforces_handle").notNull(),
  codeforcesRating: integer("codeforces_rating").notNull(),
  codeforcesMaxRating: integer("codeforces_max_rating").notNull(),
  codeforcesRank: text("codeforces_rank").notNull(),
  leetcodeHandle: text("leetcode_handle").notNull(),
  leetcodeSolved: integer("leetcode_solved").notNull(),
  leetcodeRating: integer("leetcode_rating").notNull(),
  dsaTotalSolved: text("dsa_total_solved").notNull(),
  resumeUrl: text("resume_url").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const experiences = sqliteTable("experiences", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  company: text("company").notNull(),
  role: text("role").notNull(),
  period: text("period").notNull(),
  type: text("type", { enum: ["work", "internship", "leadership"] }).notNull(),
  location: text("location").notNull(),
  summary: text("summary").notNull(),
  highlights: text("highlights").notNull(), // JSON string[]
  content: text("content").notNull().default(""),
  techStack: text("tech_stack").notNull(), // JSON string[]
  impactMetric: text("impact_metric"),
  featured: integer("featured", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const projects = sqliteTable("projects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  tagline: text("tagline").notNull(),
  category: text("category", {
    enum: ["systems", "ml-ai", "fullstack", "research", "hackathon"],
  }).notNull(),
  award: text("award"),
  period: text("period").notNull(),
  status: text("status").notNull(),
  techStack: text("tech_stack").notNull(), // JSON string[]
  metrics: text("metrics").notNull(), // JSON { label: string; value: string }[]
  problem: text("problem").notNull(),
  architecture: text("architecture").notNull(),
  decisions: text("decisions").notNull(),
  outcomes: text("outcomes").notNull(),
  content: text("content").notNull(),
  githubUrl: text("github_url"),
  liveUrl: text("live_url"),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const posts = sqliteTable("posts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  content: text("content").notNull(),
  tags: text("tags").notNull(), // JSON string[]
  readingTime: integer("reading_time").notNull().default(4),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  views: integer("views").notNull().default(0),
  likes: integer("likes").notNull().default(0),
  publishedAt: integer("published_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const updates = sqliteTable("updates", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  category: text("category", {
    enum: ["TIL", "Build", "CP", "Career", "Reading"],
  }).notNull(),
  title: text("title"),
  content: text("content").notNull(),
  linkUrl: text("link_url"),
  linkLabel: text("link_label"),
  pinned: integer("pinned", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const shelfItems = sqliteTable("shelf_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  author: text("author").notNull(),
  kind: text("kind", { enum: ["book", "paper", "article", "honor"] }).notNull(),
  status: text("status", { enum: ["reading", "completed", "award"] }).notNull(),
  takeaway: text("takeaway").notNull(),
  url: text("url"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const educationItems = sqliteTable("education_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  year: text("year").notNull(),
  institution: text("institution").notNull(),
  detail: text("detail").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const skillGroups = sqliteTable("skill_groups", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  label: text("label").notNull(),
  items: text("items").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const contactMessages = sqliteTable("contact_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  read: integer("read", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const resumeAssets = sqliteTable("resume_assets", {
  id: integer("id").primaryKey(),
  filename: text("filename").notNull(),
  dataBase64: text("data_base64").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const resumeDocuments = sqliteTable("resume_documents", {
  id: integer("id").primaryKey(),
  fullName: text("full_name").notNull(),
  subtitle: text("subtitle").notNull(),
  contactLine: text("contact_line").notNull(),
  summary: text("summary").notNull().default(""),
  sectionsJson: text("sections_json").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});
