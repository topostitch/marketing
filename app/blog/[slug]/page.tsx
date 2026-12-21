import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import ContentMotion from "@/components/motion/content-motion";
import { contentMotionRoot, reveal } from "@/components/motion/reveal-props";
import remarkRevealBlogBlocks from "@/components/blog/remark-reveal-blog-blocks";
import JsonLd from "@/components/json-ld";
import ArticleEngagement from "@/components/insights/article-engagement";
import TrackedLink from "@/components/insights/tracked-link";
import { mdxComponents } from "@/components/blog/mdx-components";
import { breadcrumbSchema, canonical, founderId, organizationId, pageMetadata } from "@/lib/seo";
import { formatDate, getAllPosts, getPost, getPublishedPosts } from "@/lib/blog";
import styles from "@/app/marketing-layout.module.css";
import blog from "../blog.module.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const metadata = pageMetadata({
    title: post.seoTitle ?? post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    article: post.draft ? undefined : { published: post.date, modified: post.updated ?? post.date },
    noindex: post.draft,
  });
  const share = post.images?.og ?? post.image ?? post.images?.hero;
  if (!share) return metadata;
  const url = process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
    ? new URL(share.path, `https://${process.env.VERCEL_URL}`).href
    : canonical(share.path);
  const images = [{ url, alt: share.alt, width: share.width, height: share.height }];
  return {
    ...metadata,
    openGraph: { ...metadata.openGraph, images },
    twitter: { ...metadata.twitter, images },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const url = canonical(`/blog/${post.slug}`);
  const isFounder = post.author === "Jacob Galito";
  const hero = post.images?.hero;
  const schemaImages = [...new Set([post.images?.og, hero, post.image]
    .filter((asset) => asset !== undefined)
    .map((asset) => canonical(asset.path)))];
  const related = getPublishedPosts()
    .filter((item) => item.slug !== post.slug)
    .slice(0, 3);
  const cta = post.cta ?? { label: "Discuss a project", href: "/contact" };

  return (
    <main id="main-content" className={`${styles.page} ${contentMotionRoot}`}>
      {!post.draft && <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          "@id": `${url}#article`,
          headline: post.title,
          description: post.description,
          url,
          mainEntityOfPage: url,
          datePublished: post.date,
          dateModified: post.updated ?? post.date,
          author: isFounder
            ? { "@type": "Person", "@id": founderId, name: post.author, url: canonical("/about") }
            : { "@type": "Organization", "@id": organizationId, name: post.author, url: canonical("/") },
          publisher: { "@id": organizationId },
          inLanguage: "en-US",
          ...(schemaImages.length ? { image: schemaImages } : {}),
          ...(post.category ? { articleSection: post.category } : {}),
          ...(post.tags?.length ? { keywords: post.tags } : {}),
        }}
      />}
      <article className={`${styles.editorial} ${styles.article} ${blog.articleLayout}`}>
        <ArticleEngagement slug={`blog/${post.slug}`} />
        <JsonLd
          data={breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ])}
        />
        <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/blog">Blog</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{post.title}</span>
        </nav>
        <header className={styles.editorialHeader}>
          <p className={styles.articleCategory} {...reveal("eyebrow")}>
            {post.category ? `${post.category} · ` : ""}
            {post.readMinutes} min read
            {post.draft && (
              <>
                {" "}
                <span className={blog.draftBadge}>Draft · hidden in production</span>
              </>
            )}
          </p>
          <h1 {...reveal("heading", 45)}>{post.title}</h1>
          <p className={styles.articleIntro} {...reveal("copy", 80)}>{post.description}</p>
          <p className={styles.articleByline} {...reveal("copy", 115)}>
            By{" "}
            {isFounder ? <Link href="/about">{post.author}</Link> : post.author}
            {post.draft ? " · Unpublished draft" : <>{" · "}Published <time dateTime={post.date}>{formatDate(post.date)}</time></>}
            {post.updated && (
              <>
                {" · "}Updated{" "}
                <time dateTime={post.updated}>{formatDate(post.updated)}</time>
              </>
            )}
          </p>
        </header>
        {hero && (
          <figure className={blog.articleHero} {...reveal("image")}>
            <Image
              src={hero.path}
              alt={hero.alt}
              width={hero.width}
              height={hero.height}
              sizes="(max-width: 48rem) calc(100vw - 2rem), 46rem"
            />
            {post.images?.credit && (
              <figcaption className={blog.photoCredit}>
                {post.images.credit.caption}{" "}
                <a href={post.images.credit.href}>
                  ({post.images.credit.name}/{post.images.credit.source})
                </a>
              </figcaption>
            )}
          </figure>
        )}
        {post.summary && (
          <aside className={styles.answerBox} aria-label="Short answer" {...reveal("card")}>
            <strong>In brief</strong>
            <p>{post.summary}</p>
          </aside>
        )}
        <div className={blog.prose}>
          <MDXRemote
            source={post.content}
            components={mdxComponents}
            options={{ mdxOptions: { remarkPlugins: [remarkGfm, remarkRevealBlogBlocks] } }}
          />
        </div>
        <section className={styles.articleCta} aria-labelledby="post-cta-heading" {...reveal("card")}>
          <h2 id="post-cta-heading">{post.ctaHeading ?? "Have a product in mind?"}</h2>
          <p>
            {post.ctaCopy ?? "Start with one product. Tell us what you have and where the model needs to work, and we’ll scope it from there."}
          </p>
          <TrackedLink
            className={styles.button}
            href={cta.href}
            eventLabel={`blog:${post.slug}`}
          >
            {cta.label}
          </TrackedLink>
        </section>
        {related.length > 0 && (
          <nav className={blog.relatedReading} aria-labelledby="related-heading">
            <h2 id="related-heading" {...reveal("heading")}>More from the blog</h2>
            <ul>
              {related.map((item, index) => (
                <li key={item.slug} {...reveal("card", 45 + index * 35)}>
                  <Link href={`/blog/${item.slug}`}>
                    <span>{item.title}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </article>
      <ContentMotion key={post.slug} />
    </main>
  );
}
