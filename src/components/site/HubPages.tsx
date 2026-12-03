import Link from 'next/link'
import { getSiteContent } from '@/lib/cms'
import { getSiteNavigation, hubPaths, type HubKind } from '@/lib/navigation'
import { getPublicArticles } from '@/lib/public-articles'
import { getPublicVideos, videoIsIndexable } from '@/lib/public-videos'
import { getPublicEntities, entityIsIndexable } from '@/lib/public-entities'
import { verifiedStaticPair } from '@/lib/hreflang'
import { jsonLD, pageMetadata, structuredData } from '@/lib/seo'
import type { Locale } from '@/lib/site'
import { AIVisual,eventVisual } from './AIVisual'
import { Breadcrumbs } from './Breadcrumbs'
import { Packages } from './Packages'
import { RelatedNavigation } from './RelatedNavigation'
import { VideoPlayer } from './VideoPlayer'
import { MediaSection } from './MediaSection'

const copy = {
  ro: {
    events: ['Muzică live pentru evenimente', 'Alege tipul evenimentului și descoperă cum putem planifica muzica împreună.'],
    portfolio: ['Muzică și portofoliu', 'Descoperă repertoriul, înregistrările și experiențele publicate de Brigitta.'],
    resources: ['Resurse și planificare', 'Ghiduri, instrumente și răspunsuri pentru organizarea unui eveniment cu muzică live.'],
    faq: ['Întrebări frecvente', 'Răspunsuri la întrebările despre programul muzical, disponibilitate și rezervare.'],
  },
  en: {
    events: ['Live music for events', 'Choose your occasion and discover how we can plan the music together.'],
    portfolio: ['Music and portfolio', 'Explore repertoire, recordings and published experiences from Brigitta.'],
    resources: ['Resources and planning', 'Guides, useful tools and answers to plan an event with live music.'],
    faq: ['Frequently asked questions', 'Answers about live music, availability and bookings.'],
  },
} as const
async function indexable(locale:Locale,kind:HubKind) {
  if (kind==='events' || kind==='resources') return true
  const c=await getSiteContent(locale)
  if (kind==='faq') return c.faqs.length>0
  const [videos,cases]=await Promise.all([getPublicVideos(locale),getPublicEntities('case-studies',locale)])
  return (c.visibility.media && (videos.some(v=>videoIsIndexable(v,true)) || c.media.length>0)) || cases.some(v=>entityIsIndexable(v,true))
}
export async function hubMetadata(locale:Locale,kind:HubKind) {
  const [title,description]=copy[locale][kind]
  const [ready,other,c]=await Promise.all([indexable(locale,kind),indexable(locale==='en'?'ro':'en',kind),getSiteContent(locale)])
  return pageMetadata(title,description,hubPaths[locale][kind],c,{
    noindex:!ready,languages:ready&&other?verifiedStaticPair(hubPaths.ro[kind],hubPaths.en[kind]):undefined,
  })
}
export async function HubPage({locale,kind}:{locale:Locale;kind:HubKind}) {
  const en=locale==='en'
  const [c,nav,guides,videos,cases]=await Promise.all([getSiteContent(locale),getSiteNavigation(locale),
    getPublicArticles(locale),getPublicVideos(locale),getPublicEntities('case-studies',locale)])
  const [title,description]=copy[locale][kind]
  const path=hubPaths[locale][kind]
  const graph=structuredData(path,title,kind==='faq'?c.faqs:false,c,false,kind==='events')
  return <main id="main">
    <section className="inner-hero hub-hero"><Breadcrumbs locale={locale} title={title}/>
      <div className="hub-hero-grid"><div><p className="eyebrow">BRIGITTA</p><h1>{title}</h1><p className="intro">{description}</p>
        <Link className="button" href={kind==='resources'?nav.tools[1].href:nav.booking}>{kind==='resources'?(en?'Start planning':'Începe planificarea'):c.cta.availability} →</Link></div>
        <AIVisual kind={kind==='events'?'wedding':kind==='portfolio'?'stage':'planning'} locale={locale}/></div>
    </section>
    {kind==='events' && <>
      <section className="section"><h2>{en?'Explore services':'Descoperă serviciile'}</h2><div className="event-card-grid">
        {nav.services.length ? nav.services.map(item=>{
          const p=nav.pages.find(p=>item.href.endsWith('/'+p.slug))
          return <Link className="event-card" key={item.href} href={item.href}><AIVisual kind={eventVisual(item.href)} locale={locale} photo={p?.sections.find(x=>x.image?.src)?.image}/>
            <div className="event-card-copy"><h3>{item.label}</h3><p>{p?.intro}</p><span className="card-link">{en?'View service':'Vezi serviciul'} →</span></div></Link>
        }) : c.events.map(item=><Link className="event-card" key={item.id} href={nav.booking}><AIVisual kind={eventVisual(item.id==='ceremony'?'baptism':item.id)} locale={locale}/>
          <div className="event-card-copy"><h3>{item.title}</h3><p>{item.description}</p><span className="card-link">{en?'Get in touch':'Discută cu noi'} →</span></div></Link>)}
      </div></section><Packages content={c} locale={locale}/>
    </>}
    {kind==='portfolio' && <section className="section">
      {nav.music.length>0 && <div className="related-grid">{nav.music.map(link=><Link href={link.href} key={link.href}>{link.label} →</Link>)}</div>}
      {c.visibility.media && videos.length>0 && <div className="portfolio-block">
        <h2>{en?'Published recordings':'Înregistrări publicate'}</h2>
        <VideoPlayer video={videos[0]} locale={locale}/>
        <div className="related-grid">{videos.map(v=><Link key={v.id} href={v.path}>{v.title} →</Link>)}</div>
        <Link className="text-link" href={nav.recordingsLink.href}>{en?'All recordings':'Toate înregistrările'} →</Link>
      </div>}
      {c.visibility.media && !videos.length && <MediaSection items={c.media} locale={locale}/>}
      {cases.length>0 && <div className="portfolio-block"><h2>{en?'Published case studies':'Studii de caz publicate'}</h2><div className="resource-card-grid">
        {cases.map(item=><Link className="resource-card" key={item.document.id} href={item.path}><h3>{item.document.title}</h3><p>{item.document.summary}</p><span className="card-link">{en?'Read more':'Citește mai mult'} →</span></Link>)}</div></div>}
      {(!c.visibility.media || !videos.length) && !cases.length && (!c.visibility.media || !c.media.length) && <p className="empty-note">{en?'Approved recordings and case studies will be added here. You can already ask about the repertoire and event formats.':'Înregistrările și studiile de caz aprobate vor fi adăugate aici. Între timp, poți discuta despre repertoriu și formatul muzical.'}</p>}
    </section>}
    {kind==='resources' && <>
      <section className="section"><h2>{en?'Plan your event':'Planifică evenimentul'}</h2><div className="event-card-grid">
        {nav.tools.slice(1).map((item,i)=><Link className="event-card" key={item.href} href={item.href}><AIVisual kind={i===2?'stage':'planning'} locale={locale}/>
          <div className="event-card-copy"><h3>{item.label}</h3><span className="card-link">{en?'Open tool':'Deschide instrumentul'} →</span></div></Link>)}
        <Link className="event-card" href={nav.hubs.faq}><AIVisual kind="planning" locale={locale}/><div className="event-card-copy"><h3>{en?'Frequently asked questions':'Întrebări frecvente'}</h3><span className="card-link">{en?'Read answers':'Vezi răspunsurile'} →</span></div></Link>
      </div></section>
      {guides.length>0 && <section className="section"><div className="section-heading split-heading"><h2>{en?'Useful guides':'Ghiduri utile'}</h2><Link className="text-link" href={nav.guideLink.href}>{en?'All guides':'Toate ghidurile'} →</Link></div><div className="resource-card-grid">
        {guides.map(g=><Link className="resource-card image-resource-card" key={g.id} href={g.path}><AIVisual kind="planning" locale={locale}/><div className="resource-card-body"><h3>{g.title}</h3><p>{g.summary}</p><span className="card-link">{en?'Read guide':'Citește ghidul'} →</span></div></Link>)}
      </div></section>}
    </>}
    {kind==='faq' && <section className="section faq-hub"><div className="faq-list">
      {c.faqs.map(f=><details key={f.question}><summary>{f.question}<span aria-hidden="true">+</span></summary><p>{f.answer}</p></details>)}
      {!c.faqs.length && <p>{en?'Ask us directly about your event.':'Ne poți adresa direct întrebările despre eveniment.'}</p>}
      <Link className="button" href={nav.booking}>{en?'Ask a question':'Adresează o întrebare'} →</Link>
    </div></section>}
    <RelatedNavigation locale={locale} current={path} context={kind==='events'?'service':kind==='portfolio'?'portfolio':'resource'}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLD(graph)}}/>
  </main>
}
