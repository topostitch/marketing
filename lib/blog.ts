import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export type BlogImage = { path: string; alt: string; width: number; height: number };

export type PostFrontmatter = {
  title: string;
  description: string;
  /** Publish date, YYYY-MM-DD. */
  date: string;
  /** Set when a post is meaningfully revised, YYYY-MM-DD. */
  updated?: string;
  author?: string;
  category?: string;
  tags?: string[];
  /** One-sentence answer shown in the "In brief" box. Defaults to description. */
  summary?: string;
  /** Primary call to action at the end of the post. */
  cta?: { label: string; href: string };
  seoTitle?: string;
  ctaHeading?: string;
  ctaCopy?: string;
  images?: {
    hero?: BlogImage;
    card?: BlogImage;
    og?: BlogImage;
    credit?: { name: string; source: string; href: string; caption: string };
  };
  /** Legacy share image, retained for posts written before variants. */
  image?: BlogImage;
  draft?: boolean;
};

export type PostSummary = Omit<PostFrontmatter, "author"> & {
  slug: string;
  author: string;
  readMinutes: number;
};

export type Post = PostSummary & { content: string };

/** Drafts are visible locally and on Vercel previews, never in production. */
function showDrafts() {
  return process.env.VERCEL_ENV !== "production";
}

function isPostFile(file: string) {
  // Files starting with "_" (like _template.mdx) are never published.
  return file.endsWith(".mdx") && !file.startsWith("_");
}

function isoDate(value: unknown) {
  return new Date(value as string).toISOString().slice(0, 10);
}

function readPost(file: string): Post {
  const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
  const { data, content } = matter(raw);
  const fm = data as PostFrontmatter;
  return {
    ...fm,
    slug: file.replace(/\.mdx$/, ""),
    date: isoDate(fm.date),
    updated: fm.updated ? isoDate(fm.updated) : undefined,
    author: fm.author ?? "TopoStitch",
    readMinutes: Math.max(1, Math.round(content.trim().split(/\s+/).length / 225)),
    content,
  };
}

export function getAllPosts(): PostSummary[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter(isPostFile)
    .map(readPost)
    .filter((post) => showDrafts() || !post.draft)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .map(({ content: _content, ...summary }) => summary);
}

export function getPublishedPosts(): PostSummary[] {
  return getAllPosts().filter((post) => !post.draft);
}

export function getPost(slug: string): Post | null {
  const file = `${slug}.mdx`;
  if (!isPostFile(file) || !fs.existsSync(path.join(BLOG_DIR, file))) return null;
  const post = readPost(file);
  if (post.draft && !showDrafts()) return null;
  return post;
}

export function formatDate(date: string) {
  const [year, month, day] = date.split("-");
  const months = ["Jan.", "Feb.", "March", "April", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
  return `${months[Number(month) - 1]} ${Number(day)}, ${year}`;
}
