import { describe, expect, it } from 'vitest'

import { optimizedImage } from '@/lib/images'

describe('optimizedImage', () => {
  it('sends JPG and PNG photos through the image converter at a size the converter allows', () => {
    expect(optimizedImage('https://pub-abc.r2.dev/media/shirt.png', 600)).toBe(
      '/_next/image?url=https%3A%2F%2Fpub-abc.r2.dev%2Fmedia%2Fshirt.png&w=640&q=80',
    )
    expect(optimizedImage('/api/media/file/shirt.JPG', 200)).toContain('&w=256&q=80')
    expect(optimizedImage('https://x.r2.dev/a.jpeg?v=2', 5000)).toContain('&w=1920&q=80')
  })

  it('leaves everything else alone', () => {
    expect(optimizedImage('https://x.r2.dev/a.webp', 600)).toBe('https://x.r2.dev/a.webp')
    expect(optimizedImage('/logo.svg', 600)).toBe('/logo.svg')
    expect(optimizedImage('data:image/png;base64,AAAA', 600)).toBe('data:image/png;base64,AAAA')
    expect(optimizedImage('/printribe-logo.png', 600)).toBe('/printribe-logo.png') // a site file, not an upload
    expect(optimizedImage(null, 600)).toBe('')
  })
})
