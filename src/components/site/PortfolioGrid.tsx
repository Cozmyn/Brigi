'use client'

import {useState} from 'react'
import Link from 'next/link'
import Image from 'next/image'
import type { Locale } from '@/lib/site'

export type PortfolioItem = {
  path:string; title:string; summary:string; kind:'video'|'case'
  photo?:{src:string;alt:string}
}

export function PortfolioGrid({items,locale}:{items:PortfolioItem[];locale:Locale}) {
  const en=locale==='en'
  const [query,setQuery]=useState('')
  const [kind,setKind]=useState<'all'|'video'|'case'>('all')
  const normalize=(text:string)=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  const matching=items.filter(item=>(kind==='all'||item.kind===kind)&&normalize(item.title+' '+item.summary).includes(normalize(query.trim())))
  const labels={all:en?'All':'Toate',video:en?'Recordings':'Înregistrări',case:en?'Case studies':'Studii de caz'}
  return <div className="portfolio-block">
    <h2>{en?'Explore the portfolio':'Explorează portofoliul'}</h2>
    <div className="portfolio-controls">
      <label>{en?'Search the portfolio':'Caută în portofoliu'}
        <input type="search" value={query} onChange={event=>setQuery(event.target.value)} />
      </label>
      <div className="portfolio-filters" role="group" aria-label={en?'Content type':'Tip de conținut'}>
        {(['all','video','case'] as const).filter(value=>value==='all'||items.some(item=>item.kind===value)).map(value=>
          <button type="button" className="button button-outline" aria-pressed={kind===value} key={value} onClick={()=>setKind(value)}>{labels[value]}</button>)}
      </div>
    </div>
    <p className="result-count" aria-live="polite">{matching.length} {en?'results':'rezultate'}</p>
    <div className="resource-card-grid">{matching.map(item=><Link className="resource-card image-resource-card" href={item.path} key={item.path}>
      {item.photo && <div className="illustration real-photo"><Image src={item.photo.src} alt={item.photo.alt} fill sizes="(max-width:760px) 100vw, 33vw" style={{objectFit:'cover'}}/></div>}
      <div className="resource-card-body"><p className="eyebrow">{labels[item.kind]}</p><h3>{item.title}</h3><p>{item.summary}</p><span className="card-link">{en?'Discover more':'Descoperă mai mult'} →</span></div>
    </Link>)}</div>
    {!matching.length && <p className="empty-note">{en?'No matching items. Try another search.':'Nu există rezultate. Încearcă altă căutare.'}</p>}
  </div>
}
