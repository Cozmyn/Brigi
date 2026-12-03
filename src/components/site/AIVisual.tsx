import Image from 'next/image'
import type { Locale } from '@/lib/site'
import { illustrationFor, type VisualKind } from '@/lib/ai-visuals'
export {eventVisual} from '@/lib/ai-visuals'

/** Approved CMS photography takes precedence; illustrative AI is never client proof. */
export function AIVisual({kind,locale='ro',photo,priority=false}:{
  kind:VisualKind;locale?:Locale;photo?:{src:string;alt:string;position?:string};priority?:boolean
}) {
  const visual=illustrationFor(kind,locale)
  return <div className={`illustration ${photo?.src?'real-photo':'ai-illustration'}`}>
    <Image src={photo?.src || visual.src} alt={photo?.src?photo.alt:visual.alt} fill
      unoptimized={!photo?.src} priority={priority}
      sizes="(max-width:760px) 100vw, (max-width:1100px) 50vw, 600px"
      style={{objectFit:'cover',objectPosition:photo?.position || (kind==='hero'?'42% center':'center')}}/>
    {!photo?.src && <span className="ai-disclosure">{kind==='hero'?(locale==='en'?'AI-generated image · illustrative model':'Imagine generată cu AI · model ilustrativ'):(locale==='en'?'AI-generated image':'Imagine generată cu AI')}</span>}
  </div>
}
