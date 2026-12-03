import Link from 'next/link'
import { getSiteContent } from '@/lib/cms'
import { getSiteNavigation } from '@/lib/navigation'
import type { Locale } from '@/lib/site'
import { NavigationMenu } from './NavigationMenu'
import { TrackedLink } from './TrackedLink'

export async function SiteHeader({ locale = 'ro' }: { locale?: Locale }) {
  const [c, nav] = await Promise.all([getSiteContent(locale), getSiteNavigation(locale)])
  const en = locale === 'en'
  return <header className="site-header global-header">
    <Link className="skip-link" href="#main">{en ? 'Skip to content' : 'Sari la conținut'}</Link>
    <Link className="wordmark" href={nav.home} aria-label={en ? 'Brigitta, homepage' : 'Brigitta, pagina principală'}>
      <span className="brand-sign" aria-hidden="true"><i/><i/><i/><i/><i/></span>
      <span>BRIGITTA<span className="brand-dot"/> <small>LIVE MUSIC</small></span>
    </Link>
    <NavigationMenu groups={nav.groups} home={nav.home} booking={nav.booking} locale={locale} availability={c.cta.availability}/>
    <TrackedLink className="header-cta" href={nav.booking}>{c.cta.availability}<span aria-hidden="true">→</span></TrackedLink>
  </header>
}
