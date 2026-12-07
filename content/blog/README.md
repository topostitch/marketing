# Blog posts

Each `.mdx` file (except ones starting with `_`) in this folder is one post at `/blog/<filename>`.

## Write a post
1. Copy `_template.mdx` to `<slug>.mdx` (lowercase, hyphens, e.g. `photogrammetry-vs-gaussian-splats.mdx`).
2. Fill in the frontmatter and write in Markdown. Tables, code blocks, and `<Callout>` boxes are supported.
3. Put images in `public/blog/<slug>/` and reference them as `/blog/<slug>/image.webp`.
4. Preview with `npm run dev` at http://localhost:3000/blog. Drafts show locally with a "Draft" label.

## Publish
Set `draft: false`, commit, and merge to `main`. Drafts are hidden from production, the sitemap, and the RSS feed (`/blog/feed.xml`).
To preview drafts on a Vercel preview deployment, set the env var `SHOW_DRAFTS=true` for the Preview environment only.

## Cross-posting
Publish here first. When reposting to LinkedIn articles, Medium, or Substack, link back to the original at `https://topostitch.dev/blog/<slug>` (on Medium, use "Import a story" so the canonical URL is set automatically).
