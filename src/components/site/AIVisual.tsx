import Image from 'next/image'
import type { Locale } from '@/lib/site'

export type VisualKind = 'wedding' | 'baptism' | 'corporate' | 'private' | 'stage' | 'planning'
const description: Record<VisualKind, [string,string]> = {
  wedding: ['Atmosferă ilustrativă de nuntă', 'Illustrative wedding scene'],
  baptism: ['Atmosferă ilustrativă de botez', 'Illustrative christening scene'],
  corporate: ['Sală de gală ilustrativă', 'Illustrative gala venue'],
  private: ['Petrecere privată ilustrativă', 'Illustrative private celebration'],
  stage: ['Microfon și lumini de scenă', 'Microphone and stage lighting'],
  planning: ['Detalii pentru planificarea unui eveniment', 'Event planning details'],
}
export function eventVisual(slug: string): VisualKind {
  if (/nunt|wedding|ceremon/.test(slug)) return 'wedding'
  if (/botez|christen|baptism/.test(slug)) return 'baptism'
  if (/corporate/.test(slug)) return 'corporate'
  if (/privat|anivers|anniversary|party/.test(slug)) return 'private'
  return 'stage'
}
/** Temporary AI illustrations, not evidence of performances or client events.
 * A real approved CMS image takes precedence and removes the AI label. */
export function AIVisual({kind, locale = 'ro', photo, priority = false}: {
  kind: VisualKind; locale?: Locale; photo?: {src: string; alt: string; position?: string}; priority?: boolean
}) {
  const en = locale === 'en'
  if (photo?.src) return <div className="illustration real-photo">
    <Image src={photo.src} alt={photo.alt} fill priority={priority}
      sizes="(max-width: 760px) 100vw, (max-width: 1200px) 50vw, 600px"
      style={{objectFit:'cover',objectPosition:photo.position || 'center'}}/>
  </div>
  return <div className="illustration ai-illustration">
    <div className={`ai-photo ai-photo--${kind}`} role="img"
      aria-label={description[kind][en ? 1 : 0]}/>
    <span className="ai-disclosure">{en ? 'AI-generated image' : 'Imagine generată cu AI'}</span>
  </div>
}
