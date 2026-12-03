import Image from 'next/image'
import { AIVisual } from './AIVisual'
import type { Locale } from '@/lib/site'
export function ArtistVisual({photo, variant='hero', priority=false, locale='ro'}: {
  photo: {src: string; alt: string; position?: string; caption?: string}
  variant?: string; priority?: boolean; locale?: Locale
}) {
  if (!photo.src) return <div className={`artist-visual visual-${variant} artist-ai-fallback`}>
    <AIVisual kind={variant==='hero'?'hero':'stage'} locale={locale} priority={priority}/>
  </div>
  return <div className={`artist-visual visual-${variant}`}>
    <Image src={photo.src} alt={photo.alt} fill priority={priority}
      sizes={variant === 'hero' ? '(max-width: 760px) 100vw, 55vw' : '(max-width: 760px) 100vw, 50vw'}
      style={{objectFit:'cover',objectPosition:photo.position || 'center'}}/>
    {photo.caption && <p className="visual-caption">{photo.caption}</p>}
  </div>
}
