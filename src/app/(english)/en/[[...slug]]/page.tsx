import Link from 'next/link'
import { notFound, permanentRedirect, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { getCMS, getHomeSEO, getPublicPages, getSiteContent } from '@/lib/cms'
import { pageMetadata, jsonLD, structuredData } from '@/lib/seo'
import { verifiedStaticPair } from '@/lib/hreflang'
import { publishedPageLanguagePair } from '@/lib/public-page-alternates'
import { AIVisual,eventVisual } from '@/components/site/AIVisual'
import { RepertoireSearch } from '@/components/site/RepertoireSearch'
import { ServiceGuideLinks } from '@/components/site/ServiceGuideLinks'
import { HomePage } from '@/components/site/HomePage'
import { RelatedNavigation } from '@/components/site/RelatedNavigation'
import { Breadcrumbs } from '@/components/site/Breadcrumbs'
import { ArtistVisual } from '@/components/site/ArtistVisual'
import { BookingForm } from '@/components/site/BookingForm'
import { RichText } from '@/components/site/RichText'
import { Packages } from '@/components/site/Packages'
type Props = {
  params: Promise<{ slug?: string[] }>
  searchParams: Promise<{ pachet?: string; selectie?: string }>
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug?.join('/') || ''
  const c = await getSiteContent('en')
  const page = (await getPublicPages('en', true)).find((p) => p.slug === slug)
  if (slug && slug !== 'booking' && !page) return { robots: { index: false, follow: false } }
  const seo = !slug ? await getHomeSEO('en') : page?.seo
  const languages = !slug
    ? verifiedStaticPair('/', '/en', await getHomeSEO('ro'), seo)
    : slug === 'booking'
      ? verifiedStaticPair('/rezervare', '/en/booking')
      : page ? await publishedPageLanguagePair('en', slug) : undefined
  const result = pageMetadata(
    page?.title ||
      (slug ? 'Contact Brigitta / Check availability' : 'Brigitta / Professional live vocalist'),
    page?.description || c.hero.description,
    `/en${slug ? `/${slug}` : ''}`,
    c,
    { ...seo, languages },
  )
  return { ...result, openGraph: { ...result.openGraph, locale: 'en_GB' } }
}
export default async function EnglishPage({ params, searchParams }: Props) {
  const slug = (await params).slug?.join('/') || ''
  const c = await getSiteContent('en')
  const pages = await getPublicPages('en', true)
  const page = pages.find((p) => p.slug === slug)
  if (slug && slug !== 'booking' && !page) {
    const cms = await getCMS()
    const routes = cms
      ? await cms.find({
          collection: 'redirects',
          overrideAccess: false,
          where: { from: { equals: `/en/${slug}` } },
          limit: 1,
        })
      : null
    const rule = routes?.docs[0]
    if (rule && /^\/(?!\/)[a-z0-9/-]*$/.test(rule.to) && rule.to !== `/en/${slug}`) {
      if (rule.code === '302' || rule.code === '307') redirect(rule.to)
      permanentRedirect(rule.to)
    }
    notFound()
  }
  const { pachet, selectie } = await searchParams
  const selected = c.packages.find((p) => p.id === selectie)
  const graph = structuredData(
    `/en${slug ? `/${slug}` : ''}`,
    page?.title || 'Brigitta / Live vocalist',
    !slug ? c.faqs.slice(0,5) : page?.faqs || false,
    c,
    Boolean(page?.showPackages) || !slug,
    !slug || slug === 'booking' || page?.type === 'service' || Boolean(page?.showPackages),
  )
  for (const entity of graph['@graph'])
    if (entity['@type'] === 'WebPage') entity.inLanguage = 'en-GB'
  if (!slug) return <><main id="main"><HomePage locale="en"/></main><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLD(graph)}}/></>
  return (
    <>
      <main id="main">
        {page ? (
          <article className="inner-page">
            <section className="inner-hero">
              <Breadcrumbs locale="en" title={page.title} parents={page.type==='service'?[{label:'Events',href:'/en/events'}]:[]}/>
              <div className={page.type==='service'?'hub-hero-grid':undefined}><div><p className="eyebrow">Brigitta / Live vocalist</p>
              <h1>{page.h1}</h1>
              <p className="intro">{page.intro}</p>
              <Link className="text-link" href="/en/booking">
                {page.ctaLabel || 'Check availability'} ↗
              </Link></div>{page.type==='service' && <AIVisual kind={eventVisual(page.slug)} locale="en" photo={page.sections.find(x=>x.image?.src)?.image}/>}</div>
            </section>
            <div className="section editorial-body">
              {page.sections.map((s, i) => (
                <section className="editorial-section" key={i}>
                  <h2>{s.heading}</h2>
                  {s.body.split('\n\n').map((p, j) => (
                    <p key={j}>{p}</p>
                  ))}
                  {s.image && <ArtistVisual photo={s.image} variant="editorial" locale="en" />}
                </section>
              ))}
              {!!page.richText && <RichText data={page.richText} />}
              {page.type==='repertoire' && c.songs.length>0 && <RepertoireSearch songs={c.songs} locale="en"/>}
              {page.faqs.map((f) => (
                <details key={f.question}>
                  <summary>{f.question}</summary>
                  <p>{f.answer}</p>
                </details>
              ))}
            </div>
            {page.showPackages && <Packages content={c} locale="en" />}
            {page.type==='service' && <ServiceGuideLinks page={page} locale="en"/>}
            <section className="section related-section">
              <div className="related-grid">
                {page.related
                  .filter((p) => pages.some((x) => x.slug === p.slug))
                  .map((p) => (
                    <Link key={p.slug} href={`/en/${p.slug}`}>
                      {p.title} ↗
                    </Link>
                  ))}
              </div>
            </section>
          </article>
        ) : null}
        <section className="section booking-section">
          <div className="booking-intro">
            {slug==='booking' && <Breadcrumbs locale="en" title="Contact and availability"/>}
            {slug === 'booking' ? <h1>{c.booking.title}</h1> : <h2>{c.booking.title}</h2>}
            <p>{c.booking.description}</p>
            {c.artist.phone && (
              <a className="contact-phone" href={`tel:${c.artist.phone.replace(/[^+\d]/g, '')}`}>
                {c.artist.phone}
              </a>
            )}
          </div>
          <BookingForm
            locale="en"
            content={c}
            initialPackage={selected?.formValue || pachet || 'unsure'}
            selectedPackageName={selected?.name}
          />
        </section>
        <RelatedNavigation locale="en" current={`/en/${slug}`}/>
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLD(graph) }} />
    </>
  )
}
