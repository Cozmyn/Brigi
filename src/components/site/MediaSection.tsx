'use client'
import { useState } from 'react'
import { isPublicURL, type SiteContent, type Locale } from '@/lib/site'
import { track } from './TrackedLink'
function youtubeID(value: string) {
  try {
    const u = new URL(value)
    const id =
      u.protocol === 'https:' && !u.username && !u.password && u.hostname === 'youtu.be'
        ? u.pathname.slice(1)
        : u.protocol === 'https:' && !u.username && !u.password &&
            ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(u.hostname) &&
            u.pathname === '/watch'
          ? u.searchParams.get('v') || ''
          : ''
    return /^[\w-]{11}$/.test(id || '') ? id : null
  } catch {
    return null
  }
}
export function MediaSection({ items: media, locale='ro' }: { items: SiteContent['media']; locale?: Locale }) {
  const en=locale==='en'
  const [playing, setPlaying] = useState<string | null>(null)
  const items = media.filter(
    (item) => isPublicURL(item.url) && (item.kind !== 'youtube' || youtubeID(item.url)),
  )
  if (!items.length) return null
  return (
    <section id="live" className="section media-section">
      <p className="eyebrow">{en?'Approved recordings':'Înregistrări aprobate și verificate'}</p>
      <h2>
        {en?'Listen to the music':'Ascultă muzica'}
      </h2>
      <div className="media-grid">
        {items.map((item) => (
          <article key={item.url}>
            <h3>{item.title}</h3>
            {item.recordingContext && <p className="media-context">{
              (en ? {live:'Live performance',studio:'Studio recording',rehearsal:'Rehearsal',other:'Recording'} : {live:'Recital live',studio:'Înregistrare de studio',rehearsal:'Repetiție',other:'Înregistrare'})[item.recordingContext]
            }</p>}
            {item.kind === 'youtube' ? (
              playing === item.url ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${youtubeID(item.url)}?autoplay=1`}
                  title={item.title}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                />
              ) : (
                <button
                  className="media-play"
                  onClick={() => {
                    setPlaying(item.url)
                    track('media_played', { title: item.title })
                  }}
                >
                  {en?'Play video':'Redă videoclipul'} <span aria-hidden="true">▶</span>
                  <small>{en?'YouTube loads when you click.':'Se încarcă de pe YouTube după apăsare.'}</small>
                </button>
              )
            ) : (
              <a
                className="text-link"
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('media_played', { title: item.title })}
              >
                {en?'Listen':'Ascultă'} {item.kind === 'spotify' ? 'Spotify' : (en?'to the recording':'materialul')} ↗
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
