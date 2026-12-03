'use client'
import {useMemo,useState} from 'react'
import type {SiteContent,Locale} from '@/lib/site'

export function RepertoireSearch({songs,locale='ro'}:{songs:SiteContent['songs'];locale?:Locale}) {
  const en=locale==='en'
  const [query,setQuery]=useState('')
  const [genre,setGenre]=useState('')
  const categories=useMemo(()=>Array.from(new Set(songs.map(s=>s.category).filter(Boolean))).sort(),[songs])
  const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  const results=songs.filter(s=>(!genre || s.category===genre) &&
    normalize(s.song+' '+s.originalArtist+' '+s.category).includes(normalize(query.trim())))
  return <section className="song-list" aria-labelledby="repertoire-results">
    <h2 id="repertoire-results">{en?'Repertoire selection':'Selecție din repertoriu'}</h2>
    <div className="field-grid" style={{marginBottom:16}}>
      <label className="field">{en?'Search songs or artists':'Caută melodii sau artiști'}<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      <label className="field">{en?'Genre':'Gen muzical'}<select value={genre} onChange={e=>setGenre(e.target.value)}>
        <option value="">{en?'All genres':'Toate genurile'}</option>{categories.map(c=><option key={c} value={c}>{c}</option>)}</select></label>
    </div>
    <p role="status">{results.length} {en?'songs':'melodii'}</p>
    <ul>{results.map((s,i)=><li key={s.song+s.originalArtist+i}><strong>{s.song}</strong><span>{s.originalArtist} · {s.category}</span></li>)}</ul>
    {!results.length && <p>{en?'No songs match your search.':'Nu există melodii care corespund căutării.'}</p>}
  </section>
}
