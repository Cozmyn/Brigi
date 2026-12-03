import Link from 'next/link'
import { PrivacyPreferences } from './Analytics'
import { getSiteContent } from '@/lib/cms'
import { getSiteNavigation } from '@/lib/navigation'
import { isPublicURL, type Locale } from '@/lib/site'
import { TrackedLink } from './TrackedLink'

export async function SiteFooter({locale = 'ro'}: {locale?: Locale}) {
  const [c, nav] = await Promise.all([getSiteContent(locale), getSiteNavigation(locale)])
  const en = locale === 'en'
  const {artist, cta} = c
  return <>
    <footer className="site-footer global-footer">
      <div className="footer-cta">
        <div><h2>{en ? 'Let’s talk about your event.' : 'Hai să vorbim despre evenimentul tău.'}</h2>
          <p>{en ? 'Tell us what you have in mind.' : 'Spune-ne ce ai în minte și discutăm detaliile împreună.'}</p></div>
        <TrackedLink className="button" href={nav.booking}>{cta.availability} <span aria-hidden="true">→</span></TrackedLink>
      </div>
      <div className="footer-directory">
        <div className="footer-brand">
          <Link className="wordmark" href={nav.home}>BRIGITTA<span className="brand-dot"/></Link>
          <p>{c.footerText}</p>
          <div className="footer-contact">
            {artist.phone && <TrackedLink event="click_phone" href={`tel:${artist.phone.replace(/[^+\d]/g,'')}`}>{artist.phone}</TrackedLink>}
            {artist.email && <Link href={`mailto:${artist.email}`}>{artist.email}</Link>}
            {artist.whatsapp && <TrackedLink event="click_whatsapp" href={`https://wa.me/${artist.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp ↗</TrackedLink>}
            {artist.serviceArea && <p>{artist.serviceArea}</p>}
            {Object.entries(artist.social).filter(([,url])=>isPublicURL(url)).map(([name,url])=>
              <Link key={name} href={url} target="_blank" rel="noopener noreferrer">{name} ↗</Link>)}
          </div>
        </div>
        {nav.groups.map(group => <nav key={group.label} aria-label={group.label}><h3>{group.label}</h3>
          {group.links.map(item => <Link key={item.href} href={item.href}>{item.label}</Link>)}
        </nav>)}
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Brigitta</span>
        <nav aria-label={en ? 'Legal information' : 'Informații legale'}>
          <Link href="/confidentialitate" hrefLang="ro">{en ? 'Privacy (RO)' : 'Confidențialitate'}</Link>
          <Link href="/cookies" hrefLang="ro">Cookies</Link>
          <Link href="/termeni" hrefLang="ro">{en ? 'Terms (RO)' : 'Termeni'}</Link>
          <Link href={nav.hubs.resources}>{en ? 'Site resources' : 'Resurse site'}</Link>
          {c.analyticsEnabled && <PrivacyPreferences/>}
        </nav>
        <span className="ai-footer-note">{en ? 'AI-labelled images are illustrative.' : 'Imaginile marcate AI sunt ilustrative.'}</span>
      </div>
    </footer>
    <div className="mobile-contact" aria-label={en ? 'Quick contact' : 'Contact rapid'}>
      {artist.phone && <TrackedLink event="click_phone" href={`tel:${artist.phone.replace(/[^+\d]/g,'')}`}>{cta.phone}</TrackedLink>}
      <TrackedLink href={nav.booking}>{cta.availability} <span aria-hidden="true">→</span></TrackedLink>
    </div>
  </>
}
