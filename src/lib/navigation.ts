import { cache } from 'react'
import { getPublicPages, getSiteContent } from '@/lib/cms'
import { getPublicArticles } from '@/lib/public-articles'
import { entityNavigation } from '@/lib/public-entities'
import { getPublicVideos } from '@/lib/public-videos'
import type { Locale } from '@/lib/site'

export type NavigationLink = { label: string; href: string }
export type NavigationGroup = { label: string; href: string; links: NavigationLink[] }
export const hubPaths = {
  ro: { events: '/evenimente', portfolio: '/portofoliu', resources: '/resurse', faq: '/intrebari-frecvente' },
  en: { events: '/en/events', portfolio: '/en/portfolio', resources: '/en/resources', faq: '/en/faq' },
} as const
export type HubKind = keyof typeof hubPaths.ro
const known: Record<string, string> = {
  'nunti-si-ceremonii': 'Nunți și ceremonii', 'solista-botez': 'Botezuri',
  'evenimente-corporate': 'Evenimente corporate', 'evenimente-private': 'Petreceri private',
  repertoriu: 'Repertoriu', despre: 'Despre Brigitta', 'video-live': 'Înregistrări',
  'muzica-live-evenimente': 'Alege muzica pentru eveniment',
  'weddings-and-ceremonies': 'Weddings and ceremonies', 'corporate-events': 'Corporate events',
  'private-events': 'Private celebrations', christenings: 'Christenings',
  repertoire: 'Repertoire', about: 'About Brigitta', 'live-video': 'Recordings',
}
const order = ['nunti-si-ceremonii', 'weddings-and-ceremonies', 'solista-botez', 'christenings',
  'evenimente-corporate', 'corporate-events', 'evenimente-private', 'private-events']
export function uniqueLinks(links: NavigationLink[]): NavigationLink[] {
  return links.filter((item, index, list) => list.findIndex(other => other.href === item.href) === index)
}
export const getSiteNavigation = cache(async (locale: Locale = 'ro') => {
  const en = locale === 'en'
  const prefix = en ? '/en' : ''
  const home = prefix || '/'
  const booking = en ? '/en/booking' : '/rezervare'
  const hubs = hubPaths[locale]
  const [pages, c, guides, videos, entities] = await Promise.all([
    getPublicPages(locale), getSiteContent(locale), getPublicArticles(locale),
    getPublicVideos(locale), entityNavigation(locale),
  ])
  const reserved = new Set([home, booking, ...Object.values(hubs), prefix + '/ghiduri',
    prefix + '/video', prefix + '/instrumente', prefix + '/formate', prefix + '/parteneri',
    prefix + '/studii-de-caz', '/confidentialitate', '/cookies', '/termeni'])
  const publicPages = pages.filter(p => !reserved.has(prefix + '/' + p.slug) &&
    (p.type !== 'media' || (c.visibility.media && (c.media.length || videos.length))))
  const link = (p: typeof pages[number]): NavigationLink => ({
    label: known[p.slug] || p.title, href: prefix + '/' + p.slug,
  })
  const services = publicPages.filter(p => p.type === 'service' || p.type === 'location')
    .sort((a,b) => (order.indexOf(a.slug) < 0 ? 99 : order.indexOf(a.slug)) -
      (order.indexOf(b.slug) < 0 ? 99 : order.indexOf(b.slug))).map(link)
  const about = publicPages.filter(p => p.type === 'about').map(link)
  const music = publicPages.filter(p => p.type === 'repertoire' || p.type === 'media').map(link)
  const editorial = publicPages.filter(p => !['service','location','about','repertoire','media'].includes(p.type)).map(link)
  const hasEntity = (slug: string) => entities.find(x => x.href === prefix + '/' + slug)
  const formats = hasEntity('formate')
  const cases = hasEntity('studii-de-caz')
  const partners = hasEntity('parteneri')
  const guideLink = { label: en ? 'Guides' : 'Ghiduri', href: prefix + '/ghiduri' }
  const recordingsLink = { label: en ? 'Live video' : 'Video live', href: prefix + '/video' }
  const tools = [
    { label: en ? 'All planning tools' : 'Toate instrumentele', href: prefix + '/instrumente' },
    { label: en ? 'Event planner' : 'Planner evenimente', href: prefix + '/instrumente/planner' },
    { label: en ? 'Budget estimator' : 'Estimator buget', href: prefix + '/instrumente/estimator' },
    { label: en ? 'Music comparator' : 'Comparator muzical', href: prefix + '/instrumente/comparator' },
  ]
  const groups: NavigationGroup[] = [
    { label: en ? 'Events' : 'Evenimente', href: hubs.events, links: [
      { label: en ? 'All events' : 'Toate evenimentele', href: hubs.events }, ...services,
      ...(formats ? [formats] : []),
      ...(c.packages.length ? [{ label: en ? 'Packages' : 'Pachete', href: home + '#pachete' }] : []),
    ] },
    { label: en ? 'Music & portfolio' : 'Muzică și portofoliu', href: hubs.portfolio, links: [
      { label: en ? 'Portfolio' : 'Portofoliu', href: hubs.portfolio }, ...music,
      ...(c.visibility.media && videos.length ? [recordingsLink] : []),
      ...(cases ? [cases] : []),
    ] },
    { label: en ? 'Resources' : 'Resurse', href: hubs.resources, links: [
      { label: en ? 'All resources' : 'Toate resursele', href: hubs.resources },
      ...(guides.length ? [guideLink] : []), ...tools,
      { label: en ? 'Frequently asked questions' : 'Întrebări frecvente', href: hubs.faq },
      ...editorial,
    ] },
    { label: en ? 'About' : 'Despre', href: about[0]?.href || booking, links: [
      ...about, ...(partners ? [partners] : []),
      ...(c.visibility.testimonials && c.testimonials.length
        ? [{ label: en ? 'Reviews' : 'Recenzii', href: home + '#recenzii' }] : []),
      { label: en ? 'Contact' : 'Contact', href: booking },
    ] },
  ].map(group => ({...group, links: uniqueLinks(group.links)}))
  // CMS custom links must point to a real published route. Keep any additional
  // public editorial pages discoverable in the global menu, not as orphan pages.
  const allowed = new Set(groups.flatMap(g => g.links.map(x => x.href)))
  for (const item of c.navigation) {
    if (allowed.has(item.href) || publicPages.some(p => prefix + '/' + p.slug === item.href)) {
      if (!groups.some(g => g.links.some(x => x.href === item.href))) groups[2].links.push(item)
    }
  }
  return { home, booking, hubs, groups, services, tools, guideLink, recordingsLink,
    hasGuides: guides.length > 0, hasVideos: c.visibility.media && videos.length > 0,
    hasCases: Boolean(cases), about, music, editorial, pages: publicPages }
})
