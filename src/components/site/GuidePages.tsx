import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { guideVisual, illustrationFor } from '@/lib/ai-visuals'
import { isScenarioGuide } from '@/lib/scenario-guides'
import { GuideDirectory } from './GuideDirectory'
import { AIVisual } from './AIVisual'
import { GuideCard } from './GuideCard'
import { Breadcrumbs } from './Breadcrumbs'
import { RelatedNavigation } from './RelatedNavigation'
import { notFound, permanentRedirect } from 'next/navigation'
import { getSiteContent } from '@/lib/cms'
import { getPublicArticle, getPublicArticles, type ArticleLocale } from '@/lib/public-articles'
import { articleRedirectTarget } from '@/cms/article-redirects'
import { articleRelatedServices } from '@/lib/article-services'
import { resolveArticleReferences, type ArticleImage } from '@/lib/article-references'
import { articleIsIndexable, articleMetadata, articleStructuredData } from '@/lib/article-seo'
import { verifiedHubPair, verifiedLanguagePair } from '@/lib/hreflang'
import { jsonLD, pageMetadata } from '@/lib/seo'

async function guideOrRedirect(locale: ArticleLocale, slug: string) {
  const article = await getPublicArticle(locale, slug)
  if (article) return article
  const target = await articleRedirectTarget(locale, slug)
  if (target) permanentRedirect(target)
  notFound()
}

function ArticleFigure({ image }: { image: ArticleImage }) {
  return <figure style={{ margin: '24px 0' }}>
    <Image src={image.src} alt={image.alt} width={image.width} height={image.height}
      unoptimized sizes="(max-width: 760px) 100vw, 900px"
      style={{ width: '100%', maxWidth: 900, height: 'auto' }} />
    {(image.caption || image.credit) && <figcaption>{image.caption}{image.caption && image.credit ? ' · ' : ''}{image.credit}</figcaption>}
  </figure>
}

function GuideShell({locale, children}: {locale:ArticleLocale;children:ReactNode}) {
  return <main id="main">{children}<RelatedNavigation locale={locale} context="resource"/></main>
}

export async function guideHubMetadata(locale: ArticleLocale) {
  const [articles, siblingArticles] = await Promise.all([
    getPublicArticles(locale), getPublicArticles(locale === 'ro' ? 'en' : 'ro'),
  ])
  const ro = locale === 'ro' ? articles : siblingArticles
  const en = locale === 'en' ? articles : siblingArticles
  const languages = verifiedHubPair(ro, en, '/ghiduri', '/en/ghiduri')
  return pageMetadata(locale === 'en' ? 'Music and event guides: vocalist, DJ and planning' : 'Ghiduri muzică nuntă: solistă, DJ, buget și organizare',
    locale === 'en' ? 'Practical guides to live vocals, wedding music and event planning, with sources and next steps.' : 'Ghiduri despre solistă la nuntă, prețuri, program muzical, botez și corporate. Checklist, surse și sfaturi pentru ofertă.',
    locale === 'en' ? '/en/ghiduri' : '/ghiduri', await getSiteContent(locale),
    { noindex: !articles.some((article) => articleIsIndexable(article)), languages })
}

export async function GuideHubPage({ locale }: { locale: ArticleLocale }) {
  const articles = await getPublicArticles(locale)
  return <GuideShell locale={locale}><section className="inner-hero"><Breadcrumbs locale={locale} parents={[{label:locale==='en'?'Resources':'Resurse',href:locale==='en'?'/en/resources':'/resurse'}]} title={locale==='en'?'Guides':'Ghiduri'}/>
    <p className="eyebrow">Brigitta / {locale === 'en' ? 'Guides' : 'Ghiduri'}</p><div className="hub-hero-grid"><div>
    <h1>{locale === 'en' ? 'Music and event planning guides' : 'Povești și ghiduri pentru evenimente'}</h1>
    <p>{locale === 'en'
      ? 'Compare live singers, DJs and bands, plan the evening and learn which details shape a personal quote.'
      : 'Compară solista vocală cu DJ-ul sau formația, pregătește cronologia și înțelege ce influențează o ofertă pentru muzică live.'}</p>
    <Link href={locale === 'en' ? '/en/booking' : '/rezervare'} className="text-link">
      {locale === 'en' ? 'Ask about your event' : 'Verifică disponibilitatea pentru eveniment'} ↗
    </Link>
  </div><AIVisual kind="planning" locale={locale}/></div></section><section className="section editorial-body">
    {!articles.length && <p>{locale === 'en' ? 'No approved guides have been published yet.' : 'Nu există încă ghiduri aprobate și publicate.'}</p>}
    <GuideDirectory locale={locale} items={articles.map(article=>({id:article.id,title:article.title,summary:article.summary || '',topic:article.topic || 'events',scenario:isScenarioGuide(article.slug)}))}>{articles.map(article=><GuideCard article={article} key={article.id}/>)}</GuideDirectory>
  </section></GuideShell>
}

export async function guideArticleMetadata(locale: ArticleLocale, slug: string) {
  const article = await guideOrRedirect(locale, slug)
  const [image, site, siblings] = await Promise.all([
    resolveArticleReferences(article), getSiteContent(locale),
    getPublicArticles(locale === 'ro' ? 'en' : 'ro'),
  ])
  const sibling = siblings.find((item) => item.id === article.id)
  const languages = verifiedLanguagePair(article, sibling)
  const cover=image.socialImage || image.sectionImages.find(Boolean) || illustrationFor(guideVisual(article.slug),locale)
  return articleMetadata(article, site, cover, languages)
}

export async function GuideArticlePage({ locale, slug }: { locale: ArticleLocale; slug: string }) {
  const article = await guideOrRedirect(locale, slug)
  const [references, services, guides] = await Promise.all([resolveArticleReferences(article), articleRelatedServices(article), getPublicArticles(locale)])
  const pageIDs=new Set(references.relatedPages.map(page=>page.id))
  const related=guides.filter(candidate=>candidate.id!==article.id).map(candidate=>({article:candidate,score:(candidate.relatedPages||[]).filter(page=>pageIDs.has(typeof page==='number'?page:page.id)).length*3+Number(candidate.topic===article.topic)})).filter(item=>item.score>0).sort((a,b)=>b.score-a.score).slice(0,3).map(item=>item.article)
  const hub = locale === 'en' ? '/en/ghiduri' : '/ghiduri'
  const scenario=isScenarioGuide(article.slug)
  const cover=references.socialImage || references.sectionImages.find(Boolean) || illustrationFor(guideVisual(article.slug),locale)
  const separateSocial = references.socialImage && !references.sectionImages.some((image) => image?.src === references.socialImage?.src)
  return <GuideShell locale={locale}><article className="inner-page">
    <header className="inner-hero">
      <nav className="breadcrumbs" aria-label={locale === 'en' ? 'Breadcrumb' : 'Fir de navigare'}>
        <Link href={locale === 'en' ? '/en' : '/'}>Brigitta</Link><span>/</span>
        <Link href={hub}>{locale === 'en' ? 'Guides' : 'Ghiduri'}</Link><span>/</span><span>{article.title}</span>
      </nav>
      <h1>{article.title}</h1><p className="intro">{article.summary}</p>
      {scenario && <p className="scenario-disclosure">{locale==='en'?'Illustrative planning scenario, not a real booking or client story.':'Poveste ilustrativă, redactată cu ajutorul AI. Nu descrie un eveniment real sau o rezervare a Brigittei.'}</p>}
      <p>{locale === 'en' ? 'Publisher' : 'Publicat de'}: {article.author}.{' '}
        {article.reviewer?.includes('AI')
          ? (locale === 'en' ? 'Editorial note' : 'Notă editorială')
          : (locale === 'en' ? 'Reviewed by' : 'Revizuit de')}: {article.reviewer}.</p>
      <p>{locale === 'en' ? 'Published' : 'Publicat'}: <time dateTime={article.publishedAt}>{article.publishedAt?.slice(0, 10)}</time>{' · '}
        {locale === 'en' ? 'Reviewed' : 'Revizuit'}: <time dateTime={article.reviewedAt}>{article.reviewedAt?.slice(0, 10)}</time></p>
      {separateSocial && references.socialImage && <ArticleFigure image={references.socialImage} />}
      {!references.socialImage && !references.sectionImages.some(Boolean) && <AIVisual kind={guideVisual(article.slug)} locale={locale}/>}
    </header>
    <div className="section editorial-body">
      {article.sections?.map((section, index) => <section className="editorial-section" key={index}>
        <h2>{section.heading}</h2>
        {references.sectionImages[index] && <ArticleFigure image={references.sectionImages[index]} />}
        {section.body.split(/\n\s*\n/).map((paragraph, i) => <p key={i}>{paragraph}</p>)}
      </section>)}
      {!!references.relatedPages.length && <section className="editorial-section">
        <h2>{locale === 'en' ? 'Related reading' : 'Pagini asociate'}</h2>
        <ul>{references.relatedPages.map((page) => <li key={page.id}><Link href={page.path}>{page.title}</Link></li>)}</ul>
      </section>}
      {!!services.length && <section className="editorial-section">
        <h2>{locale === 'en' ? 'Related packages' : 'Pachete asociate'}</h2>
        <ul>{services.map((service) => <li key={service.id}><Link href={service.href}>{service.name}</Link></li>)}</ul>
      </section>}
      <section className="editorial-section"><h2>{locale === 'en' ? 'Sources' : 'Surse'}</h2><ul>
        {article.sources?.map((source, index) => <li key={index}><a href={source.url} rel="noreferrer">{source.label}</a></li>)}
      </ul></section>
      <Link className="text-link" href={locale === 'en' ? '/en/booking' : '/rezervare'}>
        {locale === 'en' ? 'Discuss music for your event' : 'Discută despre muzica evenimentului tău'}
      </Link>
    </div>
    <section className="section article-next"><div className="section-heading split-heading"><div><p className="eyebrow">{locale==='en'?'Next steps':'Continuă planificarea'}</p><h2>{locale==='en'?'Put the ideas into practice':'Transformă ideile în programul tău'}</h2></div><Link href={hub} className="text-link">{locale==='en'?'All guides':'Toate ghidurile'} →</Link></div>
      <div className="article-actions"><Link href={locale==='en'?'/en/instrumente/planner':'/instrumente/planner'} className="small-resource-card">{locale==='en'?'Open event planner':'Deschide plannerul de eveniment'} →</Link><Link href={locale==='en'?'/en/instrumente/estimator':'/instrumente/estimator'} className="small-resource-card">{locale==='en'?'Estimate your budget':'Calculează bugetul'} →</Link><Link href={locale==='en'?'/en/booking':'/rezervare'} className="small-resource-card">{locale==='en'?'Check availability':'Verifică disponibilitatea'} →</Link></div>
      {related.length>0&&<div className="resource-card-grid">{related.map(candidate=><GuideCard article={candidate} key={candidate.id}/>)}</div>}
    </section>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLD(articleStructuredData(article, cover)) }} />
  </article></GuideShell>
}
