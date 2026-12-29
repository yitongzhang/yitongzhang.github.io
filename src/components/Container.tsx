import type { ReactNode } from 'react'

type Props = { as?: 'div' | 'header' | 'main' | 'footer' | 'section'; className?: string; children: ReactNode }

/** Centered column that holds page content. Its width is --container-content in site.css. */
export function Container({ as: Tag = 'div', className = '', children }: Props) {
  return <Tag className={`mx-auto max-w-content ${className}`.trim()}>{children}</Tag>
}
