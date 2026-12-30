// Points images at the smaller copies made by scripts/images.mjs. width and
// height only reserve the space while loading; the shown size stays the same.
const images = __IMAGES__

export function imageProps(src: string, index: number) {
  const image = images[src.startsWith('/') ? src : `/${src}`]
  return { ...(image ?? { src }), loading: index === 0 ? ('eager' as const) : ('lazy' as const) }
}

/** The same for the <img> tags in a post's HTML. */
export function fastImages(html: string): string {
  let index = 0
  return html.replace(/<img\b[^>]*>/g, (tag) => {
    const src = tag.match(/\ssrc="([^"]*)"/)?.[1]
    if (!src) return tag
    const props = imageProps(src, index++)
    const size = 'width' in props ? ` width="${props.width}" height="${props.height}"` : ''
    return tag.replace(/\ssrc="[^"]*"/, () => ` src="${props.src}"${size} loading="${props.loading}"`)
  })
}
