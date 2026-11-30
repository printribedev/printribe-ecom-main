/**
 * Photos uploaded in the admin are stored as they were uploaded (a PNG stays a heavy PNG).
 * This turns a photo address into the site's built-in image converter address, which sends visitors a smaller WebP copy.
 * Only JPG and PNG photos are converted. Anything else (SVG, WebP, local files) is left alone.
 */
const SIZES = [128, 256, 384, 640, 750, 828, 1080, 1200, 1920] // widths the converter allows

export const optimizedImage = (url: string | null | undefined, width: number): string => {
  if (!url) return ''
  if (!/\.(jpe?g|png)(\?|$)/i.test(url)) return url
  const ok = /^https?:\/\//i.test(url) || url.startsWith('/api/media/file/')
  if (!ok) return url
  const w = SIZES.find((s) => s >= width) ?? 1920
  return `/_next/image?url=${encodeURIComponent(url)}&w=${w}&q=80`
}
