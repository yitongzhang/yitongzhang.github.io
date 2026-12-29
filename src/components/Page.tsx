import type { ReactNode } from 'react'
import { navigation } from '../lib/data'
import { Container } from './Container'
import { Subscribe } from './Subscribe'

/**
 * Site chrome: header, the page, and the footer. Links are plain <a> tags on
 * purpose: pages load as full documents, like the old site. `footnote` is a line
 * about the page itself, shown first in the footer.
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
      <Container as="footer" className="text-caption text-muted">
        {footnote && <p>{footnote}</p>}
        <Subscribe />
        <p>
          Find me elsewhere on <a href="https://twitter.com/zhayitong">Twitter</a>, <a href="https://github.com/yitongzhang">Github</a>, and{' '}
          <a href="https://www.linkedin.com/in/yitongzhang/">Linkedin</a>. Email me at zha.yitong@gmail.com, especially about HCI, design tooling, game design, crypto,
          immigration, and finding hidden talent. This site was redesigned in 2021. View my old site <a href="/oldsite">here.</a>
        </p>
      </Container>
    </>
  )
}
