import type { MetadataRoute } from 'next'
import { getAllPosts } from '@/lib/blog'

const SITE = 'https://topostitch.dev'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/platform', '/stories', '/learn', '/blog'].map((path) => ({
    url: `${SITE}${path}`,
    changeFrequency: 'monthly' as const,
    priority: path === '' ? 1 : 0.7,
  }))
  const posts = getAllPosts()
    .filter((post) => !post.draft)
    .map((post) => ({
      url: `${SITE}/blog/${post.slug}`,
      lastModified: post.updated ?? post.date,
      changeFrequency: 'yearly' as const,
      priority: 0.6,
    }))
  return [...pages, ...posts]
}
