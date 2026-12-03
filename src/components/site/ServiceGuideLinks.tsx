import Link from 'next/link'
import type { EditorialPage } from '@/lib/editorial'
import type { Locale } from '@/lib/site'
import { getPublicArticles } from '@/lib/public-articles'
import { GuideCard } from './GuideCard'

export async function ServiceGuideLinks({page,locale='ro'}:{page:EditorialPage;locale?:Locale}) {
  const en=locale==='en'
  const articles=await getPublicArticles(locale)
  const matches=articles.filter(article=>article.relatedPages?.some(ref=>
    typeof ref==='number'?ref===page.id:ref.id===page.id))
  if (!matches.length) return null
  return <section className="section service-guides"><div className="section-heading split-heading"><div><p className="eyebrow">{en?'Plan with confidence':'Inspirație și planificare'}</p><h2>{en?'Helpful guides for your event':'Ghiduri pentru acest tip de eveniment'}</h2></div>
    <Link className="text-link" href={en?'/en/ghiduri':'/ghiduri'}>{en?'All guides':'Toate ghidurile'} →</Link></div>
    <div className="resource-card-grid">{matches.slice(0,3).map(article=><GuideCard article={article} key={article.id}/>)}</div>
    <div className="inline-actions"><Link className="text-link" href={en?'/en/instrumente/planner':'/instrumente/planner'}>{en?'Build your event plan':'Construiește programul evenimentului'} →</Link><Link className="text-link" href={en?'/en/instrumente/estimator':'/instrumente/estimator'}>{en?'Estimate your budget':'Estimează bugetul'} →</Link></div>
  </section>
}
