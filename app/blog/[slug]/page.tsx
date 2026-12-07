import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import Header from '@/components/header'
import Footer from '@/components/footer'
import { mdxComponents } from '@/components/blog/mdx-components'
import { formatDate, getAllPosts, getPost } from '@/lib/blog'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) return {}
  const url = `/blog/${post.slug}`
  return {
    title: post.title,
    description: post.description,
    authors: [{ name: post.author }],
    keywords: post.tags,
    alternates: { canonical: url },
    robots: post.draft ? { index: false, follow: false } : undefined,
    openGraph: {
      type: 'article',
      url,
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [post.author ?? 'TopoStitch'],
      tags: post.tags,
      images: post.image ? [post.image] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: post.image ? [post.image] : undefined,
    },
  }
}

export default async function BlogPost({ params }: Props) {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) notFound()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: { '@type': post.author === 'TopoStitch' ? 'Organization' : 'Person', name: post.author },
    publisher: { '@type': 'Organization', name: 'TopoStitch', url: 'https://topostitch.dev' },
    mainEntityOfPage: `https://topostitch.dev/blog/${post.slug}`,
    keywords: post.tags?.join(', '),
    ...(post.image ? { image: `https://topostitch.dev${post.image}` } : {}),
  }

  return (
    <>
      <Header />
      <main id="main-content" className="w-full pt-16">
        <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <Link href="/blog" className="text-sm text-muted-foreground hover:text-foreground">
            ← All posts
          </Link>

          <header className="mt-6 border-b border-border pb-8">
            <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              {post.category && <span className="font-medium uppercase tracking-wide">{post.category}</span>}
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              <span>{post.readingMinutes} min read</span>
              {post.draft && <span className="rounded bg-muted px-2 py-0.5">Draft — not visible in production</span>}
            </div>
            <h1 className="text-balance text-3xl font-medium leading-tight text-foreground md:text-4xl">{post.title}</h1>
            <p className="mt-4 text-lg font-light leading-relaxed text-muted-foreground">{post.description}</p>
            <p className="mt-4 text-sm text-muted-foreground">By {post.author}</p>
          </header>

          <div className="prose prose-neutral mt-10 max-w-none prose-headings:font-medium prose-a:text-accent prose-a:underline-offset-4 prose-table:text-sm prose-th:text-left prose-code:before:content-none prose-code:after:content-none prose-code:font-normal [&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-muted [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:py-0.5 prose-pre:bg-neutral-900">
            <MDXRemote source={post.content} components={mdxComponents} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
          </div>

          <aside className="mt-14 rounded-xl border border-border bg-muted/30 p-6">
            <p className="font-medium text-foreground">Working on a capture or publishing project?</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              TopoStitch is an early-stage platform for keeping 3D representations connected to their sources, metadata, and provenance. We&apos;re talking with early pilot partners.
            </p>
            <a href="mailto:hello@topostitch.dev" className="mt-4 inline-block text-sm text-foreground underline underline-offset-4 hover:text-accent">
              hello@topostitch.dev
            </a>
          </aside>
        </article>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Footer />
      </main>
    </>
  )
}
