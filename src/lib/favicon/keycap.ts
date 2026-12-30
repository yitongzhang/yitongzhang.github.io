// A keycap that goes down when someone presses a key on the page and comes back
// up when they let go. Browsers only tell a page about keys pressed while the
// page itself is focused, so typing in the address bar or another tab does nothing.
//
// Safari ignores or lags behind icon swaps, so its keycap stays up.
//
// Chrome repaints a tab for a new icon only 5 times a second, but for a new
// title right away. The new icon takes a few milliseconds to load, so for a
// moment after each press or release the script adds and removes an invisible
// character at the end of the title, which gets the icon drawn as soon as it's in.
import up from '../../../public/favicon-keycap.svg?raw'

// The same drawing 5 units shorter: the top moves down and the bottom edge stays put.
const down = up.replace('y="2" width="30" height="29"', 'y="7" width="30" height="24"').replace('y="3"', 'y="8"')
if (down === up) throw new Error('favicon-keycap.svg changed: update how keycap.ts presses it')

const url = (svg: string) => 'data:image/svg+xml,' + encodeURIComponent(svg.trim())

const script = `if (!/Apple/.test(navigator.vendor)) {
  const title = document.title
  const chrome = /Google/.test(navigator.vendor)
  const link = document.createElement('link')
  link.rel = 'icon'
  const held = new Set()
  let isDown = false, pressedAt, downTimer, upTimer, repaintUntil = 0, marked = false
  const repaint = () => {
    const more = performance.now() < repaintUntil
    marked = more && !marked
    document.title = marked ? title + '\\u200b' : title
    if (more) requestAnimationFrame(repaint)
    else repaintUntil = 0
  }
  const show = (down) => {
    if (down === isDown) return
    isDown = down
    link.href = down ? '${url(down)}' : '${url(up)}'
    // The page's own icons have to go first, or Chrome ignores the first press.
    document.querySelectorAll('link[rel=icon]').forEach((other) => other === link || other.remove())
    if (!link.isConnected) document.head.append(link)
    if (chrome) {
      if (!repaintUntil) requestAnimationFrame(repaint)
      repaintUntil = performance.now() + 150
    }
  }
  const release = () => {
    if (held.size) return
    // Quick taps stay down long enough to be seen.
    clearTimeout(upTimer)
    upTimer = setTimeout(show, 80 - (performance.now() - pressedAt), false)
  }
  addEventListener('keydown', (event) => {
    if (event.repeat) return
    held.add(event.code)
    clearTimeout(downTimer)
    clearTimeout(upTimer)
    pressedAt = performance.now()
    // Fast typists press the next key before letting go of the last, so pop up in between.
    if (isDown) {
      show(false)
      pressedAt += 40
      downTimer = setTimeout(show, 40, true)
    } else show(true)
  }, true)
  addEventListener('keyup', (event) => {
    held.delete(event.code)
    // While Cmd is held, macOS doesn't report other keys being let go.
    if (event.key === 'Meta') held.clear()
    release()
  }, true)
  addEventListener('blur', () => {
    held.clear()
    release()
  })
}`

export const keycap = {
  links: [
    { rel: 'icon', href: '/favicon.ico?v=5', sizes: '32x32' },
    { rel: 'icon', type: 'image/svg+xml', href: '/favicon-keycap.svg', sizes: 'any' },
  ],
  script,
}
