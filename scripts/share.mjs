// Makes what shows when a page is shared: a still of its title, and a video of the title being
// typed at a terminal cursor. Runs from vite.config.ts for every page, so new posts get theirs
// from their title alone.
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import ffmpeg from '@ffmpeg-installer/ffmpeg'
import { create } from 'fontkit'
import sharp from 'sharp'

const OUT = 'public/_share' // git-ignored; cached forever by public/_headers
const FONT = 'src/fonts/label.woff2'

const WIDTH = 1200
const HEIGHT = 630
const MARGIN = 64
const SIZE = 56 // four times body size: about body size once a chat app has scaled it down
const LINE = SIZE * 1.4
const INK = '#1a1a1a'

const FPS = 30
const FRAMES_PER_LETTER = 2
const BLINK = 16 // frames the waiting cursor stays on, then off
const BLINKS_BEFORE = 1
const BLINKS_AFTER = 4

const fontFile = readFileSync(FONT)
const font = create(fontFile)
const scale = SIZE / font.unitsPerEm
const letterWidth = font.glyphForCodePoint(32).advanceWidth * scale // every letter is this wide
const perLine = Math.floor((WIDTH - 2 * MARGIN) / letterWidth)

/** Breaks a title into lines. Done once for the whole title, so words don't jump lines as they're typed. */
function wrap(title) {
  const lines = ['']
  for (const word of title.split(/\s+/)) {
    const line = lines.at(-1)
    if (!line) lines[lines.length - 1] = word
    else if (line.length + 1 + word.length <= perLine) lines[lines.length - 1] += ` ${word}`
    else lines.push(word)
  }
  return lines
}

/** The first `typed` letters of the title, bottom left, with or without the cursor after them. */
function svg(lines, typed, cursor) {
  const shapes = []
  let left = typed
  let end = null
  lines.forEach((line, row) => {
    const baseline = HEIGHT - MARGIN - (lines.length - 1 - row) * LINE
    const shown = [...line].slice(0, Math.max(0, left))
    shown.forEach((letter, column) => {
      const glyph = font.glyphForCodePoint(letter.codePointAt(0))
      shapes.push(`<path transform="translate(${MARGIN + column * letterWidth} ${baseline}) scale(${scale} ${-scale})" d="${glyph.path.toSVG()}"/>`)
    })
    if (left >= 0) end = { x: MARGIN + shown.length * letterWidth, baseline }
    left -= [...line].length || 1
    if (left === 0) left = -1 // the cursor waits after the last letter, not on the next line
  })
  if (cursor) shapes.push(`<rect x="${end.x}" y="${end.baseline - font.ascent * scale}" width="${letterWidth}" height="${(font.ascent - font.descent) * scale}"/>`)
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}"><rect width="100%" height="100%" fill="#fff"/><g fill="${INK}">${shapes.join('')}</g></svg>`,
  )
}

/** What the video shows, in order: [letters typed, cursor on, frames]. Its last frame is the still. */
function timeline(letters) {
  const blink = (typed, times) => Array.from({ length: times }, () => [[typed, true, BLINK], [typed, false, BLINK]]).flat()
  const typing = Array.from({ length: letters }, (_, i) => [i + 1, true, FRAMES_PER_LETTER])
  return [...blink(0, BLINKS_BEFORE), [0, true, BLINK], ...typing, ...blink(letters, BLINKS_AFTER)]
}

async function writeVideo(lines, file) {
  const encoder = spawn(ffmpeg.path, [
    ...['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', `${WIDTH}x${HEIGHT}`, '-r', `${FPS}`, '-i', '-'],
    ...['-c:v', 'libx264', '-threads', '1', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-f', 'mp4', file],
  ], { stdio: ['pipe', 'inherit', 'inherit'] })
  const done = new Promise((resolve, reject) => {
    encoder.on('error', reject)
    encoder.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg stopped with code ${code}`))))
  })
  done.catch(() => {}) // reported by the await below
  encoder.stdin.on('error', () => {}) // the same failure, seen from the other side
  const letters = lines.reduce((sum, line) => sum + [...line].length, 0)
  for (const [typed, cursor, frames] of timeline(letters)) {
    const image = await sharp(svg(lines, typed, cursor)).toColourspace('b-w').removeAlpha().raw().toBuffer()
    for (let i = 0; i < frames; i++) {
      if (!encoder.stdin.write(image)) await Promise.race([new Promise((resolve) => encoder.stdin.once('drain', resolve)), done])
    }
  }
  encoder.stdin.end()
  await done
}

/** Page path -> its still and video. `titles` maps each page's path to the title to show. */
export async function buildShare(titles) {
  mkdirSync(OUT, { recursive: true })
  const settings = createHash('sha256').update(readFileSync(new URL(import.meta.url))).update(fontFile).digest('hex')
  const jobs = Object.entries(titles).map(([path, title]) => {
    const missing = [...title].filter((letter) => !font.hasGlyphForCodePoint(letter.codePointAt(0)))
    if (missing.length) throw new Error(`${path}: ${FONT} has no "${missing.join('')}". Add it in scripts/label_font.py.`)
    const name = path.replace(/\.html$/, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-/, '') || 'home'
    const hash = createHash('sha256').update(settings).update(title).digest('hex').slice(0, 10)
    return { path, title, image: `${name}-${hash}.png`, video: `${name}-${hash}.mp4` }
  })
  const queue = [...jobs]
  await Promise.all(
    Array.from({ length: Math.min(4, availableParallelism()) }, async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        const lines = wrap(job.title)
        if (!existsSync(`${OUT}/${job.image}`)) writeFileSync(`${OUT}/${job.image}`, await sharp(svg(lines, Infinity, false)).png({ palette: true }).toBuffer())
        if (!existsSync(`${OUT}/${job.video}`)) {
          // Renamed once complete, so a build that's interrupted never leaves half a video behind.
          await writeVideo(lines, `${OUT}/${job.video}.part`)
          renameSync(`${OUT}/${job.video}.part`, `${OUT}/${job.video}`)
        }
      }
    }),
  )
  const used = new Set(jobs.flatMap(({ image, video }) => [image, video]))
  for (const file of readdirSync(OUT)) if (!used.has(file)) rmSync(`${OUT}/${file}`)
  return Object.fromEntries(jobs.map(({ path, image, video }) => [path, { image: `/_share/${image}`, video: `/_share/${video}` }]))
}
