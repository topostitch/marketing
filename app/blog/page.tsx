import Link from 'next/link'
import Header from '@/components/header'
import Footer from '@/components/footer'
import { formatDate, getAllPosts } from '@/lib/blog'

export const metadata = {
  title: 'Blog',
  description: 'Notes on 3D capture, file formats, metadata, provenance, and publishing digital records of physical objects and places.',
  alternates: {
    canonical: '/blog',
    types: { 'application/rss+xml': '/blog/feed.xml' },
  },
}

export default function BlogIndex() {
  const posts = getAllPosts()

  return (
    <>
      <Header />
      <main id="main-content" className="w-full pt-16">
        <section className="w-full border-b border-border">
          <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
            <p className="text-sm font-medium tracking-wide text-muted-foreground">TopoStitch Blog</p>
            <h1 className="mt-3 text-balance text-3xl font-medium text-foreground md:text-4xl">
              Field notes on turning physical things into trustworthy digital records.
            </h1>
            <p className="mt-4 font-light leading-relaxed text-muted-foreground">
              Practical writing on capture, 3D formats, metadata, provenance, and publishing — from the team building TopoStitch in Richmond, Virginia.
            </p>
          </div>
        </section>

        <section className="w-full">
          <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
            {posts.length === 0 ? (
              <p className="text-muted-foreground">The first posts are on the way.</p>
            ) : (
              <ul className="divide-y divide-border">
                {posts.map((post) => (
                  <li key={post.slug} className="py-8 first:pt-0">
                    <article>
                      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        {post.category && <span className="font-medium uppercase tracking-wide">{post.category}</span>}
                        <time dateTime={post.date}>{formatDate(post.date)}</time>
                        <span>{post.readingMinutes} min read</span>
                        {post.draft && <span className="rounded bg-muted px-2 py-0.5">Draft</span>}
                      </div>
                      <h2 className="text-xl font-medium text-foreground md:text-2xl">
                        <Link href={`/blog/${post.slug}`} className="hover:underline hover:underline-offset-4">
                          {post.title}
                        </Link>
                      </h2>
                      <p className="mt-2 leading-relaxed text-muted-foreground">{post.description}</p>
                    </article>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
        <Footer />
      </main>
    </>
  )
}
