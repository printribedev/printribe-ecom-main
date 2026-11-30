'use client'

import React, { useState } from 'react'

import { optimizedImage } from '@/lib/images'

type Props = Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'width'> & {
  src: string
  /** About how wide the photo is shown on screen, in pixels. Pick a bit larger for sharp screens. */
  width: number
}

/** A normal <img> that asks for a smaller WebP copy of the photo. If that ever fails, it shows the original photo instead. */
export function OptImg({ src, width, alt = '', ...rest }: Props) {
  const [failed, setFailed] = useState(false)
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...rest} alt={alt} src={failed ? src : optimizedImage(src, width)} onError={() => setFailed(true)} />
}
