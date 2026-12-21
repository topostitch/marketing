import ContentMotion from "@/components/motion/content-motion";
import { contentMotionRoot, reveal } from "@/components/motion/reveal-props";
import Breadcrumbs from "@/components/breadcrumbs";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import styles from "@/app/marketing-layout.module.css";
import blog from "./blog.module.css";
import { formatDate, getAllPosts } from "@/lib/blog";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Blog: 3D Product Models, Formats & AR",
    description:
      "Practical notes from TopoStitch on 3D product models, GLB and USDZ, AR on product pages, and preparing assets for ecommerce.",
    path: "/blog",
  }),
  alternates: {
    canonical: "https://www.topostitch.dev/blog",
    types: { "application/rss+xml": "https://www.topostitch.dev/blog/feed.xml" },
  },
};

export default function BlogIndex() {
  const posts = getAllPosts();
  return (
    <main id="main-content" className={`${styles.page} ${contentMotionRoot}`}>
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
        ]}
      />
      <section className={styles.salesIntro} aria-labelledby="blog-title">
        <p className={styles.salesLabel} {...reveal("eyebrow")}>TOPOSTITCH BLOG</p>
        <h1 id="blog-title" {...reveal("heading", 45)}>Notes on making products easier to see online.</h1>
        <p {...reveal("copy", 80)}>
          Practical writing on 3D product models, file formats, AR, and getting
          assets ready for the places you sell, from the TopoStitch studio in
          Richmond, Virginia.
        </p>
      </section>
      <section className={styles.section} aria-labelledby="latest-posts">
        <div className={styles.sectionIntro}>
          <h2 id="latest-posts" {...reveal("heading")}>Latest posts</h2>
        </div>
        {posts.length === 0 ? (
          <p {...reveal("copy", 65)}>The first posts are on the way.</p>
        ) : (
          <div className={`${styles.grid} ${styles.two}`}>
            {posts.map((post, index) => {
              const thumbnail = post.images?.card ?? post.images?.hero;
              return (
                <article
                  className={`${styles.card} ${blog.postCard}`}
                  key={post.slug}
                  {...reveal("card", 45 + (index % 2) * 35)}
                >
                  {thumbnail && (
                    <div>
                      <Image
                        className={blog.cardImage}
                        src={thumbnail.path}
                        alt={thumbnail.alt}
                        width={thumbnail.width}
                        height={thumbnail.height}
                        sizes="(max-width: 48rem) calc(100vw - 4rem), 36rem"
                      />
                      {post.images?.credit && (
                        <p className={blog.photoCredit}>
                          <a href={post.images.credit.href}>
                            ({post.images.credit.name}/{post.images.credit.source})
                          </a>
                        </p>
                      )}
                    </div>
                  )}
                  <p className={styles.articleCategory}>
                    {post.category ? `${post.category} · ` : ""}
                    {formatDate(post.date)} · {post.readMinutes} min read
                    {post.draft && (
                      <>
                        {" "}
                        <span className={blog.draftBadge}>Draft</span>
                      </>
                    )}
                  </p>
                  <h3>{post.title}</h3>
                  <p>{post.description}</p>
                  <Link
                    className={`${styles.button} ${styles.buttonSecondary}`}
                    href={`/blog/${post.slug}`}
                    aria-label={`Read post: ${post.title}`}
                  >
                    Read post
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>
      <ContentMotion />
    </main>
  );
}
