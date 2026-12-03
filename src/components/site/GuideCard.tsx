import Link from 'next/link'
import type { PublicArticle } from '@/lib/public-articles'
import { readApprovedArticleImage } from '@/lib/article-references'
import { guideVisual } from '@/lib/ai-visuals'
import { isScenarioGuide } from '@/lib/scenario-guides'
import { AIVisual } from './AIVisual'

export async function GuideCard({article}:{article:PublicArticle}) {
  const en=article.locale==='en'
  let photo=await readApprovedArticleImage(article.seo?.image)
  if (!photo) {
    for (const section of (article.sections || []).slice(0,8)) {
      photo=await readApprovedArticleImage(section.image)
      if(photo) break
    }
  }
  return <Link className="resource-card image-resource-card" href={article.path}>
    <AIVisual kind={guideVisual(article.slug)} locale={article.locale} photo={photo || undefined}/>
    <div className="resource-card-body"><p className="eyebrow">{isScenarioGuide(article.slug)?(en?'Planning scenario':'Poveste ilustrativă'):(en?'Guide':'Ghid practic')}</p>
      <h3>{article.title}</h3><p>{article.summary}</p>
      <span className="card-link">{en?'Read guide':'Citește ghidul'} →</span>
    </div>
  </Link>
}
