# Blog posts

Each `.mdx` file in this folder (except files starting with `_`) is a post at `/blog/<filename>`.

## Write a post
1. Copy `_template.mdx` to `<slug>.mdx` (lowercase, hyphens, e.g. `cad-to-glb.mdx`).
2. Fill in the frontmatter and write in Markdown. Tables, code blocks and `<Callout>` boxes are supported.
3. Put images in `public/blog/<slug>/` and reference them as `/blog/<slug>/image.webp`.
4. Preview with `npm run dev` at http://localhost:3000/blog. Drafts are labeled.

## Hero, card and share images

Add an optional `images` block in frontmatter (see `_template.mdx`). Each variant
is a local image URL with `alt`, `width` and `height` matching the file.

- **hero:** wide editorial crop near the article title, usually 16:9.
- **card:** tighter 4:3 crop on the blog index; uses the hero if not set.
- **og:** separate landscape sharing image (1200 × 627 recommended for LinkedIn).
  Also used for X cards. Without it, the legacy `image`, then the hero, then the
  site-wide share image is used.
- Existing posts without art remain text-first. Body images are edited in MDX
  independently. Use rights-cleared files, don’t put essential information only
  in an image, and use a new filename when replacing art already cached by social platforms.

Use `images.credit` for the common source photo. Write the hero caption in
sentence case and present tense, then let the template add the linked
parenthetical credit: `(Photographer Name/Unsplash)`. The card uses the same
credit. Add individual credits in the article body when an inline image has a
different source. Don’t infer where or when a photo was taken.

## Publish
Drafts (`draft: true`) are visible locally and on Vercel preview deployments, and are hidden in production, the sitemap, RSS (`/blog/feed.xml`) and `llms.txt`.
To publish, set `draft: false` and merge to the production branch.

## Content rules
Match the visible site: no public prices, turnaround promises, or capabilities not on offer. Link claims about third-party platforms to their official documentation.

## Cross-posting
Publish here first. When reposting to LinkedIn, Medium or Substack, link back to `https://www.topostitch.dev/blog/<slug>`. On Medium, use "Import a story" so the canonical URL is set automatically.
