import Link from 'next/link'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'

function SmartLink({ href = '', ...props }: ComponentPropsWithoutRef<'a'>) {
  if (href.startsWith('/') || href.startsWith('#')) {
    return <Link href={href} {...props} />
  }
  return <a href={href} target="_blank" rel="noopener noreferrer" {...props} />
}

/** Highlighted aside for key takeaways. Usage: <Callout title="Short answer">...</Callout> */
function Callout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="not-prose my-8 rounded-xl border border-border bg-muted/40 p-6">
      {title && <p className="mb-2 text-sm font-medium uppercase tracking-wide text-muted-foreground">{title}</p>}
      <div className="space-y-3 leading-relaxed text-foreground [&_a]:underline [&_a]:underline-offset-4">{children}</div>
    </aside>
  )
}

export const mdxComponents = {
  a: SmartLink,
  Callout,
}
