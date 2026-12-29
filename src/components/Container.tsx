import type { ReactNode } from 'react'

/** Centered column that holds page content. Its width is --container-content in site.css. */
export function Container({ as: Tag = 'div', children }: { as?: 'div' | 'header' | 'main' | 'footer' | 'section'; children: ReactNode }) {
  return <Tag className="mx-auto max-w-content">{children}</Tag>
}
