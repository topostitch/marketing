import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog')

export type PostFrontmatter = {
  title: string
  description: string
  date: string // ISO date, e.g. 2026-12-07
  updated?: string
  author?: string
  category?: string
  tags?: string[]
  image?: string
  draft?: boolean
}

export type PostSummary = PostFrontmatter & {
  slug: string
  readingMinutes: number
}

export type Post = PostSummary & { content: string }

const showDrafts = process.env.NODE_ENV !== 'production' || process.env.SHOW_DRAFTS === 'true'

function isPostFile(file: string) {
  // Files starting with "_" (like _template.mdx) are never published.
  return file.endsWith(".mdx") && !file.startsWith("_")
}

function readingMinutes(content: string) {
  const words = content.trim().split(/\s+/).length
  return Math.max(1, Math.round(words / 225))
}

function readPost(file: string): Post {
  const slug = file.replace(/\.mdx?$/, '')
  const raw = fs.readFileSync(path.join(BLOG_DIR, file), 'utf8')
  const { data, content } = matter(raw)
  const fm = data as PostFrontmatter
  return {
    ...fm,
    date: new Date(fm.date).toISOString().slice(0, 10),
    updated: fm.updated ? new Date(fm.updated).toISOString().slice(0, 10) : undefined,
    author: fm.author ?? 'TopoStitch',
    slug,
    content,
    readingMinutes: readingMinutes(content),
  }
}

export function getAllPosts(): PostSummary[] {
  if (!fs.existsSync(BLOG_DIR)) return []
  return fs
    .readdirSync(BLOG_DIR)
    .filter(isPostFile)
    .map(readPost)
    .filter((post) => showDrafts || !post.draft)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .map(({ content: _content, ...summary }) => summary)
}

export function getPost(slug: string): Post | null {
  const file = ['.mdx'].map((ext) => slug + ext).find((f) => fs.existsSync(path.join(BLOG_DIR, f)))
  if (!file || !isPostFile(file)) return null
  const post = readPost(file)
  if (post.draft && !showDrafts) return null
  return post
}

export function formatDate(date: string) {
  return new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })
}
