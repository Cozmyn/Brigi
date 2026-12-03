import Link from 'next/link'
import type { PublicArticle } from '@/lib/public-articles'
import type { PublicEntity } from '@/lib/public-entities'
import type { Locale } from '@/lib/site'
import { GuideCard } from './GuideCard'

export function HomepageResources({guides,cases,locale='ro'}: {guides:PublicArticle[];cases:PublicEntity[];locale?:Locale}) {
  const en=locale==='en'
  if (!guides.length && !cases.length) return null
  return <section className="section homepage-resources">
    <div className="section-heading split-heading"><div><p className="eyebrow">{en?'Discover more':'Descoperă mai mult'}</p>
      <h2 id="resources-title">{en?'Guides and experiences':'Povești, idei și ghiduri pentru evenimentul tău'}</h2></div>
      <Link className="text-link" href={en?'/en/ghiduri':'/ghiduri'}>{en?'All guides':'Toate ghidurile'} →</Link></div>
    <div className="resource-card-grid">
      {guides.slice(0,3).map(article=><GuideCard article={article} key={'guide-'+article.id}/>)}
      {cases.slice(0,2).map(study=><article className="resource-card" key={'case-'+study.document.id}>
        <p className="eyebrow">{en?'Case study':'Studiu de caz'}</p><h3><Link href={study.path}>{study.document.title}</Link></h3>
        <p>{study.document.summary}</p><Link href={study.path} className="text-link">{en?'Read case study':'Vezi studiul de caz'} →</Link>
      </article>)}
    </div>
  </section>
}
