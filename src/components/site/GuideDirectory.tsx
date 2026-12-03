'use client'
import {useState,type ReactNode,Children} from 'react'
import type {Locale} from '@/lib/site'

export function GuideDirectory({locale,items,children}:{locale:Locale;items:{id:number;title:string;summary:string;topic:string;scenario:boolean}[];children:ReactNode}) {
  const en=locale==='en'
  const [query,setQuery]=useState('')
  const [filter,setFilter]=useState('all')
  const labels=[['all',en?'All':'Toate'],['music',en?'Music':'Muzică'],['events',en?'Events':'Evenimente'],['parties',en?'Parties':'Petreceri'],['scenario',en?'Illustrative stories':'Povești ilustrative']]
  const normalized=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  const cards=Children.toArray(children)
  const match=items.map(item=>(filter==='all'||(filter==='scenario'?item.scenario:item.topic===filter))&&normalized(item.title+' '+item.summary).includes(normalized(query.trim())))
  return <>
    <div className="guide-controls"><label>{en?'Find a guide':'Caută un ghid'}<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={en?'Wedding, budget, music…':'Nuntă, buget, repertoriu…'}/></label>
      <div className="portfolio-filters" role="group" aria-label={en?'Filter guides':'Filtrează ghidurile'}>{labels.map(([value,label])=><button type="button" className="button button-outline" aria-pressed={filter===value} key={value} onClick={()=>setFilter(value)}>{label}</button>)}</div>
    </div>
    <p className="result-count" aria-live="polite">{match.filter(Boolean).length} {en?'guides':'ghiduri'}</p>
    <div className="resource-card-grid guide-directory">{cards.map((card,index)=><div key={items[index]?.id || index} hidden={!match[index]}>{card}</div>)}</div>
    {!match.some(Boolean)&&<p className="empty-note">{en?'No matching guides. Try another search.':'Nu am găsit un ghid. Încearcă altă căutare.'}</p>}
  </>
}
