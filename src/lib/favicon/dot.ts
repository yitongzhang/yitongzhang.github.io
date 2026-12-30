// Turns the favicon's orange dot through every hue, once every 10 seconds.
//
// Safari ignores or lags behind icon swaps, so it keeps the orange dot, and so
// do phones and people who ask their system for less motion. The script changes
// the icon on every screen refresh and pauses while the tab is in the background.
//
// Chrome repaints a tab for a new icon only 5 times a second, but for a new
// title right away. So in Chrome each change also adds or removes an invisible
// character at the end of the title, which carries the icon along with it.
//
// There is one set of colors for light tabs and one for dark ones. Hues that
// would be hard to see are darkened for light tabs (yellow, green, cyan) and
// lightened for dark ones (red, blue, purple). The rest are full strength.
const SECONDS = 10
const FRAMES = SECONDS * 60
const STOPS = 60 // colors sent to the browser, which blends between them
const ORANGE = 39

type Rgb = [number, number, number]

const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const luminance = ([r, g, b]: Rgb) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)

function contrast(a: Rgb, b: Rgb) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}

function hsl(hue: number, lightness: number): Rgb {
  const channel = (n: number) => {
    const k = (n + hue / 30) % 12
    return lightness - Math.min(lightness, 1 - lightness) * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return [channel(0), channel(8), channel(4)]
}

/** The color in OKLab, where distance matches how different two colors look. */
function oklab(color: Rgb): Rgb {
  const [r, g, b] = color.map(linear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

/** All the hues from orange round to orange, each step looking equally big, as one string of hex colors. */
function colorSet(tab: Rgb, minContrast: number, step: number): string {
  const path = Array.from({ length: 721 }, (_, i) => {
    let lightness = 0.5
    while (contrast(hsl(ORANGE + i / 2, lightness), tab) < minContrast) lightness += step
    return hsl(ORANGE + i / 2, lightness)
  })
  const travelled = [0]
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [oklab(path[i - 1]), oklab(path[i])]
    travelled.push(travelled[i - 1] + Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]))
  }
  return Array.from({ length: STOPS }, (_, n) => {
    const color = path[travelled.findIndex((d) => d >= (n / STOPS) * travelled[720])]
    return color.map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('')
  }).join('')
}

// Chrome's own tab colors. The original orange has a contrast of just under 2 on white, so nothing is fainter than that.
const LIGHT = colorSet([1, 1, 1], 1.97, -0.001)
const DARK = colorSet([60 / 255, 60 / 255, 60 / 255], 3, 0.001)

const script = `if (!/Apple/.test(navigator.vendor) && matchMedia('(prefers-reduced-motion: no-preference) and (any-pointer: fine)').matches)
  addEventListener('load', () => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 32
    const context = canvas.getContext('2d')
    context.arc(16, 16, 13, 0, 7)
    const dark = matchMedia('(prefers-color-scheme: dark)')
    const drawn = {}
    const icon = (frame) => {
      const colors = dark.matches ? '${DARK}' : '${LIGHT}'
      const stop = Math.floor(frame / ${FRAMES / STOPS})
      const blend = (frame % ${FRAMES / STOPS}) / ${FRAMES / STOPS}
      const part = (i, n) => parseInt(colors.substr((i % ${STOPS}) * 6 + n, 2), 16)
      const color = [0, 2, 4].map((n) => Math.round(part(stop, n) * (1 - blend) + part(stop + 1, n) * blend))
      context.fillStyle = \`rgb(\${color})\`
      context.clearRect(0, 0, 32, 32)
      context.fill()
      return canvas.toDataURL()
    }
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
        shown = frame
        link.href = drawn[frame + dark.matches * ${FRAMES}] ??= icon(frame)
        if (chrome) document.title = frame % 2 ? title + '\\u200b' : title
        document.querySelectorAll('link[rel=icon]').forEach((other) => other === link || other.remove())
      }
      requestAnimationFrame(draw)
    })
  })`

export const dot = {
  links: [
    // The dot is 13px wide, centered in the 16px icon.
    { rel: 'icon', href: '/favicon-dot.ico', sizes: '32x32' },
    { rel: 'icon', type: 'image/svg+xml', href: '/favicon-dot.svg', sizes: 'any' },
  ],
  script,
}
