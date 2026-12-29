import type { ReactNode } from 'react'

/** A list entry's title with its date right after it, flowing as one line of text. The row carries the h2's usual margins. */
export function TitleRow({ title, date }: { title: ReactNode; date: ReactNode }) {
  return (
    <div className="mt-10 mb-1">
      <h2 className="inline">{title}</h2> <span className="ml-1 whitespace-nowrap text-caption text-muted">{date}</span>
    </div>
  )
}
