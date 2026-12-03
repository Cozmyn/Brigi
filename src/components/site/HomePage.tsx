import Link from 'next/link'
import type { Locale } from '@/lib/site'
import { getSiteContent } from '@/lib/cms'
import { getSiteNavigation } from '@/lib/navigation'
import { getPublicVideos } from '@/lib/public-videos'
import { getPublicArticles } from '@/lib/public-articles'
import { getPublicEntities } from '@/lib/public-entities'
import { ArtistVisual } from './ArtistVisual'
import { AIVisual, eventVisual } from './AIVisual'
import { BookingForm } from './BookingForm'
import { VideoShowcase } from './VideoShowcase'
import { HomepageResources } from './HomepageResources'
import { Packages } from './Packages'
import { TrackedLink } from './TrackedLink'

export async function HomePage({locale='ro'}: {locale?: Locale}) {
  const en = locale === 'en'
  const [c, nav, allVideos, guides, cases] = await Promise.all([
    getSiteContent(locale), getSiteNavigation(locale), getPublicVideos(locale),
    getPublicArticles(locale), getPublicEntities('case-studies', locale),
  ])
  const videos = c.visibility.media ? allVideos : []
  const repertoire = nav.music.find(link=>/repertoriu|repertoire/.test(link.href))
  const services = nav.services.map(link => ({
    ...link, page: nav.pages.find(p=>link.href.endsWith('/'+p.slug)),
    event: c.events.find(e=>e.href===link.href),
  }))
  return <>
    <section className="hero redesigned-hero">
      <div className="hero-copy">
        <p className="eyebrow">{en ? 'Live music for your special event' : 'Muzică live pentru evenimente speciale'}</p>
        <h1 className="hero-title"><span className="hero-name">{c.hero.title[0]}</span><br/><em>{!en && c.hero.title[1]==='Vocea unei seri.'?'O voce pentru momente memorabile.':c.hero.title[1]}</em>
          <span className="hero-service-label">{en ? 'Live vocalist for weddings and events' : 'Solistă vocală live pentru nunți și evenimente'}</span>
        </h1>
        <p className="hero-description">{c.hero.description}</p>
        <div className="hero-actions">
          <TrackedLink className="button" href={nav.booking}>{c.cta.availability} <span aria-hidden="true">→</span></TrackedLink>
          <Link className="button button-outline" href={videos.length ? nav.recordingsLink.href : nav.hubs.portfolio}>
            {videos.length ? (en ? 'Listen to recordings' : 'Ascultă live') : (en ? 'Explore the music' : 'Descoperă muzica')} <span aria-hidden="true">→</span>
          </Link>
        </div>
        {c.artist.phone && <TrackedLink className="hero-phone" event="click_phone" href={`tel:${c.artist.phone.replace(/[^+\d]/g,'')}`}>{c.artist.phone}</TrackedLink>}
        <div className="hero-trust"><span>{en ? 'Varied repertoire' : 'Repertoriu variat'}</span><span>{en ? 'Personalised programme' : 'Program personalizat'}</span><span>{en?'Live vocals':'Interpretare vocală live'}</span></div>
      </div>
      <ArtistVisual photo={c.photos.hero} priority locale={locale}/>
    </section>
    {c.visibility.credentials && c.verifiedCredentials.length>0 && <div className="credibility-strip">
      <span>{en?'Verified credentials':'Parcurs artistic verificat'}</span>
      <ul>{c.verifiedCredentials.map(item=><li key={item.sourceURL}><a href={item.sourceURL} target="_blank" rel="noopener noreferrer">{item.label} ↗</a></li>)}</ul>
    </div>}
    <section className="section events-section" id="evenimente">
      <div className="section-heading split-heading"><div><p className="eyebrow">{en?'Your event':'Evenimentul tău'}</p>
        <h2>{en?'Choose the right experience':'Alege experiența potrivită pentru evenimentul tău'}</h2></div>
        <Link className="text-link" href={nav.hubs.events}>{en?'All events':'Toate evenimentele'} →</Link></div>
      <div className="event-card-grid">
        {services.length ? services.map(s=><Link key={s.href} className="event-card event-card--photo" href={s.href}>
          <AIVisual kind={eventVisual(s.page?.slug || s.href)} locale={locale} photo={s.page?.sections.find(x=>x.image?.src)?.image}/>
          <div className="event-card-copy"><h3>{s.label}</h3><p>{s.event?.description || s.page?.intro}</p>
            <span className="card-link">{en?'View details':'Descoperă serviciul'} →</span></div>
        </Link>) : c.events.map(e=><Link key={e.id} className="event-card event-card--photo" href={nav.booking}>
          <AIVisual kind={eventVisual(e.id==='ceremony'?'baptism':e.id)} locale={locale}/>
          <div className="event-card-copy"><h3>{e.title}</h3><p>{e.description}</p><span className="card-link">{en?'Ask about your event':'Discută despre eveniment'} →</span></div>
        </Link>)}
      </div>
    </section>
    {!en ? <VideoShowcase videos={videos}/> : videos.length>0 && <section className="section">
      <h2>Listen to recordings</h2><div className="related-grid">{videos.slice(0,3).map(v=><Link key={v.id} href={v.path}>{v.title} →</Link>)}</div>
      <Link className="text-link" href={nav.recordingsLink.href}>All recordings →</Link></section>}
    <section className="section experience-section" id="experienta">
      <div className="experience-image"><ArtistVisual photo={c.photos.live} variant="live" locale={locale}/></div>
      <div className="experience-copy"><p className="eyebrow">{en?'The live experience':'Experiența live'}</p>
        <h2>{en?'Music that fits your occasion':'Descoperă atmosfera unui eveniment cu muzică live'}</h2>
        <p>{en?c.artist.biography:c.experience.description}</p>
        {!en && <ul className="moment-list">{c.experience.moments.map(item=><li key={item}>{item}</li>)}</ul>}
        <div className="inline-actions"><Link className="button" href={nav.hubs.portfolio}>{en?'Explore portfolio':'Vezi portofoliul'} →</Link><Link className="text-link" href={nav.about[0]?.href || nav.booking}>{en?'About Brigitta':'Povestea Brigitta'} →</Link></div>
      </div>
    </section>
    <section className="section repertoire-section" id="repertoriu">
      <div className="repertoire-inner"><div><p className="eyebrow">{en?'Music':'Muzică'}</p>
        <h2>{en?'Romanian and international music':c.repertoire.title}</h2>
        <p>{en?c.hero.description:c.repertoire.description}</p>
        <Link className="text-link" href={repertoire?.href || nav.hubs.portfolio}>{en?'Explore repertoire':'Descoperă repertoriul'} →</Link>
      </div>{!en && <ul className="repertoire-list">{c.repertoire.categories.map(x=><li key={x}>{x}</li>)}</ul>}</div>
    </section>
    <Packages content={c} locale={locale}/>
    <section className={c.photos.portrait.src?"section artist-section":"section artist-section artist-text-only"}>
      {c.photos.portrait.src && <div className="artist-frame"><ArtistVisual photo={c.photos.portrait} variant="portrait" locale={locale}/></div>}
      <div><p className="eyebrow">{en?'About the artist':'Despre artistă'}</p><h2>{en?'Meet Brigitta':c.headings.about}</h2>
        <p>{c.artist.biography}</p><Link className="text-link" href={nav.about[0]?.href || nav.booking}>{en?'About Brigitta':'Despre Brigitta'} →</Link></div>
    </section>
    <section className="section tools-home-teaser">
      <div><p className="eyebrow">{en?'Planning':'Planificare'}</p>
        <h2>{en?'Plan your event at your own pace':'Pregătește evenimentul tău, pas cu pas'}</h2>
        <p>{en?'Free tools, no account required.':'Instrumente gratuite, fără cont, pentru programul muzical și bugetul tău.'}</p>
        <Link className="button" href={nav.hubs.resources}>{en?'Explore resources':'Explorează instrumentele'} →</Link></div>
      <div className="resource-card-grid tools-home-links">{nav.tools.slice(1).map((item,i)=><Link className="small-resource-card" href={item.href} key={item.href}><span className="tool-symbol" aria-hidden="true">{['◫','▤','▥'][i]}</span><span>{item.label}<small>{en?['Plan the timeline','Estimate costs','Compare options'][i]:['Organizează programul','Calculează bugetul','Compară opțiunile'][i]}</small></span><span aria-hidden="true">→</span></Link>)}</div>
    </section>
    <HomepageResources guides={guides} cases={cases} locale={locale}/>
    {!en && <section className="section process-section"><p className="eyebrow">Cum funcționează</p><h2>{c.headings.process}</h2>
      <ol className="process-grid">{c.process.map((s,i)=><li key={s.title}><span className="process-number">{i+1}</span><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
    </section>}
    {c.visibility.testimonials && c.testimonials.length>0 && <section id="recenzii" className="section testimonials">
      <p className="eyebrow">{en?'Reviews':'Recenzii'}</p><h2>{en?'What clients say':'Ce spun clienții'}</h2>
      <div className="testimonial-grid">{c.testimonials.map(t=><figure key={t.author+t.quote}><blockquote>{t.quote}</blockquote><figcaption>{t.author} · {t.context}</figcaption></figure>)}</div>
    </section>}
    {c.faqs.length>0 && <section className="section faq-section" id="intrebari"><div>
      <p className="eyebrow">FAQ</p><h2>{en?'Frequently asked questions':c.headings.faq}</h2>
      <Link className="text-link" href={nav.hubs.faq}>{en?'All questions':'Toate întrebările'} →</Link></div>
      <div className="faq-list">{c.faqs.slice(0,5).map(f=><details key={f.question}><summary>{f.question}<span aria-hidden="true">+</span></summary><p>{f.answer}</p></details>)}</div>
    </section>}
    <section className="section booking-section" id="contact"><div className="booking-intro">
      <p className="eyebrow">{en?'Contact':'Hai să vorbim'}</p><h2>{c.booking.title}</h2><p>{c.booking.description}</p>
      {c.artist.phone && <TrackedLink event="click_phone" className="contact-phone" href={`tel:${c.artist.phone.replace(/[^+\d]/g,'')}`}>{c.artist.phone}</TrackedLink>}
      {c.artist.whatsapp && <TrackedLink event="click_whatsapp" className="text-link" href={`https://wa.me/${c.artist.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp →</TrackedLink>}
    </div><BookingForm content={{booking:c.booking,packages:c.packages,events:c.events,analyticsEnabled:c.analyticsEnabled}} locale={locale}/></section>
  </>
}
