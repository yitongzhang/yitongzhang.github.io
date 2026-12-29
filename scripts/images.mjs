// Makes the smaller copies of images that pages load. Runs from vite.config.ts,
// so a new image only has to be put in public/assets and used as normal.
// Originals are never touched: old URLs and the feed still use them.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { basename, extname } from 'node:path'
import sharp from 'sharp'

const SOURCES = ['public/assets/img', 'public/assets/blogImg']
const OUT = 'public/_img' // git-ignored; cached forever by public/_headers
const WIDTH = 1120 // twice the 560px column, for high-density screens
const SETTINGS = `webp-82-${WIDTH}` // part of each file's hash, so changing it makes new URLs

/** Original URL -> the copy to load, and the original's size. */
export async function buildImages() {
  mkdirSync(OUT, { recursive: true })
  const files = SOURCES.flatMap((dir) =>
    readdirSync(dir, { recursive: true })
      .map((f) => `${dir}/${f}`)
      .filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f) && statSync(f).isFile()),
  )
  const entries = await Promise.all(
    files.map(async (file) => {
      const input = readFileSync(file)
      const hash = createHash('sha256').update(SETTINGS).update(input).digest('hex').slice(0, 10)
      const name = basename(file, extname(file)).toLowerCase().replace(/[^a-z0-9]+/g, '-')
      const out = `${OUT}/${name}-${hash}.webp`
      const { autoOrient } = await sharp(input).metadata()
      if (!existsSync(out)) {
        writeFileSync(out, await sharp(input).autoOrient().resize({ width: WIDTH, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer())
      }
      const original = file.replace(/^public/, '')
      const smaller = statSync(out).size < input.length
      return [original, { src: smaller ? out.replace(/^public/, '') : original, width: autoOrient.width, height: autoOrient.height }]
    }),
  )
  const used = new Set(entries.map(([, { src }]) => basename(src)))
  for (const f of readdirSync(OUT)) if (!used.has(f)) rmSync(`${OUT}/${f}`)
  return Object.fromEntries(entries)
}
