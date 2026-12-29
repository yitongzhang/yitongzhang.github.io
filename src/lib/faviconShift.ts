// Turns the favicon's orange dot through every hue, once every 6 seconds.
//
// Safari ignores or lags behind icon swaps, so it keeps the orange dot, and so
// do phones and people who ask their system for less motion. The script draws
// all its icons up front, swaps them on every screen refresh and pauses while
// the tab is in the background.
//
// Chrome repaints a tab for a new icon only 5 times a second, but for a new
// title right away. So in Chrome each swap also adds or removes an invisible
// character at the end of the title, which carries the icon along with it.
//
// The hues are spaced to make every step look equal. The original icon links are
// removed on every swap because in development React puts them back when it starts.
const FRAMES = 360
const SECONDS = 6
const ORANGE = 39

/** A full-strength hue in OKLab, where distance matches how different two colors look. */
function oklab(hue: number): [number, number, number] {
  const channel = (n: number) => {
    const k = (n + hue / 60) % 6
    const c = 1 - Math.max(0, Math.min(k, 4 - k, 1))
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  const [r, g, b] = [channel(5), channel(3), channel(1)]
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

/** Hues all the way round from orange, each looking equally different from the one before. */
function evenHues(count: number): number[] {
  const travelled = [0]
  for (let i = 0; i < 360; i++) {
    const [a, b] = [oklab(ORANGE + i), oklab(ORANGE + i + 1)]
    travelled.push(travelled[i] + Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]))
  }
  return Array.from({ length: count }, (_, n) => {
    const target = (n / count) * travelled[360]
    const i = travelled.findIndex((d) => d > target) - 1
    return Math.round(ORANGE + i + (target - travelled[i]) / (travelled[i + 1] - travelled[i])) % 360
  })
}

export const faviconShift = `if (!/Apple/.test(navigator.vendor) && matchMedia('(prefers-reduced-motion: no-preference) and (any-pointer: fine)').matches)
  addEventListener('load', () => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 32
    const context = canvas.getContext('2d')
    context.arc(16, 16, 13, 0, 7)
    const icons = ${JSON.stringify(evenHues(FRAMES))}.map((hue) => {
      context.clearRect(0, 0, 32, 32)
      context.fillStyle = \`hsl(\${hue} 100% 50%)\`
      context.fill()
      return canvas.toDataURL()
    })
    const link = document.head.appendChild(document.createElement('link'))
    link.rel = 'icon'
    const title = document.title
    const chrome = /Google/.test(navigator.vendor)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) document.title = title
    })
    let shown, start
    requestAnimationFrame(function draw(now) {
      start ??= now
      const frame = Math.floor((now - start) / ${(SECONDS * 1000) / FRAMES}) % ${FRAMES}
      if (frame !== shown) {
        link.href = icons[(shown = frame)]
        if (chrome) document.title = frame % 2 ? title + '\\u200b' : title
        document.querySelectorAll('link[rel=icon]').forEach((other) => other === link || other.remove())
      }
      requestAnimationFrame(draw)
    })
  })`
