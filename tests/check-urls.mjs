// Requests every URL the old site served (tests/fixtures/legacy-urls.json) and
// checks the new site answers the same way: same status, same redirect target,
// byte-identical files. Pages that have since moved (/work, /about, and
// posts with an old_permalink) must redirect to their new address, which must load. Usage: node tests/check-urls.mjs [base-url]
import { readdirSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const base = (process.argv[2] ?? 'http://localhost:4173').replace(/\/$/, '')
const { urls } = JSON.parse(readFileSync(new URL('./fixtures/legacy-urls.json', import.meta.url), 'utf8'))

const postsDir = new URL('../_posts/', import.meta.url)
const moved = new Map([['/about.html', '/about'], ['/work.html', '/work']])
for (const file of readdirSync(postsDir)) {
  const source = readFileSync(new URL(file, postsDir), 'utf8')
  const from = source.match(/^old_permalink:\s*(\S+)/m)?.[1]
  const to = source.match(/^permalink:\s*(\S+)/m)?.[1]
  if (from) moved.set(from, to).set(from.replace(/\.html$/, ''), to)
}
// The food and workout log and the email list were removed on purpose: their pages go home, the log's assets are gone.
for (const path of ['/DIARY.html', '/log', '/log/', '/log/index.html', '/thanks', '/thanks.html']) moved.set(path, '/')
const removed = new Set(['/assets/css/log.css', '/assets/js/log.js', '/assets/js/log-chart.js'])
// Redrawn on purpose, so it only has to load. The old pages' icons in /img/favicon stay as they were.
const redrawn = new Set(['/favicon.ico'])
for (const entry of urls) {
  if (redrawn.has(entry.path)) entry.sha256 = undefined
  if (removed.has(entry.path)) Object.assign(entry, { status: 404, sha256: undefined })
  const to = moved.get(entry.path)
  if (to) Object.assign(entry, { status: 301, location: to })
}
urls.push(...[...new Set(moved.values())].map((path) => ({ path, status: 200 })))

async function check(entry) {
  const res = await fetch(base + encodeURI(entry.path), { redirect: 'manual' })
  const problems = []
  if (res.status !== entry.status) problems.push(`status ${res.status}, expected ${entry.status}`)
  if (entry.location) {
    const location = res.headers.get('location') ?? ''
    if (new URL(location, base).pathname !== entry.location) problems.push(`redirects to ${location}, expected ${entry.location}`)
  }
  if (entry.sha256 && res.status === 200) {
    const hash = createHash('sha256').update(Buffer.from(await res.arrayBuffer())).digest('hex')
    if (hash !== entry.sha256) problems.push('content differs from the original file')
  } else {
    await res.body?.cancel()
  }
  return problems.length ? `${entry.path}: ${problems.join('; ')}` : null
}

const failures = []
for (let i = 0; i < urls.length; i += 16) {
  for (const result of await Promise.all(urls.slice(i, i + 16).map(check))) if (result) failures.push(result)
}
// A repeat visit sends the ETag back and must not get "not found" for an unchanged page.
for (const path of ['/feed', '/oldsite/', '/2021/', '/2021/work']) {
  const first = await fetch(base + path)
  await first.body?.cancel()
  const etag = first.headers.get('etag')
  const repeat = await fetch(base + path, { headers: etag ? { 'If-None-Match': etag } : {} })
  await repeat.body?.cancel()
  if (!first.ok || !(repeat.ok || repeat.status === 304)) failures.push(`${path}: first visit ${first.status}, repeat visit ${repeat.status}`)
}
for (const f of failures) console.log(`FAIL ${f}`)
console.log(failures.length ? `\n${failures.length} of ${urls.length} URLs failed` : `All ${urls.length} URLs answer as expected`)
process.exit(failures.length ? 1 : 0)
