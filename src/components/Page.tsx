import type { ReactNode } from 'react'
import { navigation } from '../lib/data'

/**
 * Site chrome: header, the page, and the footer. Links are plain <a> tags on
 * purpose: pages load as full documents, like the old site, so page scripts
 * (diary tooltips) always run.
 */
export function Page({ current, children }: { current?: string; children: ReactNode }) {
  return (
    <>
      <header>
        <a href="/">Yitong Zhang</a>
        <nav>
          <ul>
            {navigation.map((item) => (
              <li key={item.link}>
                <a href={item.link} aria-current={current === item.link ? 'page' : undefined}>
                  {item.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main>{children}</main>
      <footer>
        <p>
          Find me elsewhere on <a href="https://twitter.com/zhayitong">Twitter</a>, <a href="https://github.com/yitongzhang">Github</a>, and{' '}
          <a href="https://www.linkedin.com/in/yitongzhang/">Linkedin</a>. Email me at zha.yitong@gmail.com, especially about HCI, design tooling, game design, crypto,
          immigration, and finding hidden talent. This site was redesigned in 2021. View my old site <a href="/oldsite">here.</a>
        </p>
      </footer>
    </>
  )
}
