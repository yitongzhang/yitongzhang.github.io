import type { ReactNode } from 'react'
import { navigation } from '../lib/data'
import { Container } from './Container'

/**
 * Site chrome: header, the page, and the footer. Links are plain <a> tags on
 * purpose: pages load as full documents, like the old site. `footnote` is a
 * sentence about the page itself, shown first in the footer.
 */
export function Page({ current, footnote, children }: { current?: string; footnote?: ReactNode; children: ReactNode }) {
  return (
    <>
      <Container as="header" className="flex justify-between">
        <a href="/" className="no-underline">Yitong Zhang</a>
        <nav>
          <ul className="mb-0 flex list-none gap-4 pl-0">
            {navigation.map((item) => (
              <li key={item.link}>
                <a href={item.link} className="no-underline" aria-current={current === item.link ? 'page' : undefined}>
                  {item.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
      <Container as="main">{children}</Container>
      <Container as="footer" className="mt-12">
        <p className="text-label text-muted">
          {footnote && <>{footnote} </>}
          This blog rarely updates. Please use <a href="/feed.xml">RSS</a> to get updates. Find me elsewhere on <a href="https://twitter.com/zhayitong">Twitter</a>,{' '}
          <a href="https://github.com/yitongzhang">Github</a>, and <a href="https://www.linkedin.com/in/yitongzhang/">Linkedin</a>. Reach me at{' '}
          <a href="mailto:zha.yitong@gmail.com" data-copy="zha.yitong@gmail.com">zha.yitong@gmail.com</a> – I unironically love long emails from strangers. This
          site was redesigned in 2026. View my old site <a href="/oldsite">here</a>.
        </p>
      </Container>
    </>
  )
}
