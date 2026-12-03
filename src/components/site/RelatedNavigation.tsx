import Link from 'next/link'
import { getSiteNavigation } from '@/lib/navigation'
import type { Locale } from '@/lib/site'

export async function RelatedNavigation({locale='ro', current, context='general'}: {
  locale?: Locale; current?: string; context?: 'general' | 'service' | 'resource' | 'portfolio'
}) {
  const nav = await getSiteNavigation(locale)
  const en = locale === 'en'
  const candidates = [
    ...(context !== 'service' ? [{label: en ? 'Music for your event' : 'Muzică pentru evenimentul tău',href:nav.hubs.events}] : nav.services),
    ...(context !== 'portfolio' ? [{label: en ? 'Music and portfolio' : 'Muzică și portofoliu', href:nav.hubs.portfolio}] : []),
    ...(context !== 'resource' ? [{label: en ? 'Planning resources' : 'Resurse de planificare',href:nav.hubs.resources}] : nav.tools),
    ...(nav.hasGuides ? [nav.guideLink] : []),
    {label:en ? 'Contact and availability' : 'Contact și disponibilitate',href:nav.booking},
  ].filter(x=>x.href !== current)
  const links = candidates.filter((x,i,a)=>a.findIndex(y=>y.href===x.href)===i)
  return <section className="section related-section next-steps" aria-label={en ? 'Explore related pages' : 'Pagini recomandate'}>
    <h2>{en ? 'Where to next?' : 'Ce vrei să descoperi mai departe?'}</h2>
    <div className="related-grid">{links.map(x=><Link key={x.href} href={x.href}>{x.label}<span aria-hidden="true">→</span></Link>)}</div>
  </section>
}
