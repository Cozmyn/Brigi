'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef } from 'react'
import type { NavigationGroup } from '@/lib/navigation'
import type { Locale } from '@/lib/site'

export function NavigationMenu({groups, home, booking, locale, availability}: {
  groups: NavigationGroup[]; home: string; booking: string; locale: Locale; availability: string
}) {
  const en = locale === 'en'
  const pathname = usePathname()
  const root = useRef<HTMLDivElement>(null)
  const closeMenus = useCallback(() => {
    root.current?.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(d => { d.open = false })
  },[])
  useEffect(() => { closeMenus() }, [pathname,closeMenus])
  useEffect(() => {
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) closeMenus() }
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const opened = root.current?.querySelector<HTMLDetailsElement>('details[open]')
      if (opened) { closeMenus(); opened.querySelector('summary')?.focus() }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [closeMenus])
  const isCurrent = (href: string) => !href.includes('#') && pathname === href
  const link = (item: {label: string; href: string}) => <Link key={item.href} href={item.href}
    aria-current={isCurrent(item.href) ? 'page' : undefined} onClick={closeMenus}>{item.label}</Link>
  return <div ref={root} className="global-nav">
    <nav className="desktop-nav" aria-label={en ? 'Main navigation' : 'Navigație principală'}>
      {link({label: en ? 'Home' : 'Acasă', href: home})}
      {groups.map(group => <details className="resource-menu" key={group.label}
        onToggle={e => {
          if (e.currentTarget.open) root.current?.querySelectorAll<HTMLDetailsElement>('.desktop-nav details[open]').forEach(d => {
            if (d !== e.currentTarget) d.open = false
          })
        }}>
        <summary className={group.links.some(x => isCurrent(x.href)) ? 'nav-active' : undefined}>{group.label}</summary>
        <div className="resource-menu-panel">{group.links.map(link)}</div>
      </details>)}
      {link({label: 'Contact', href: booking})}
    </nav>
    <Link href={en ? '/' : '/en'} className="language-switch" hrefLang={en ? 'ro' : 'en'}
      aria-label={en ? 'Română' : 'English'}>{en ? 'RO' : 'EN'}</Link>
    <details className="mobile-menu">
      <summary aria-label={en ? 'Open navigation' : 'Deschide meniul'}><span/><span/><span/><span className="sr-only">{en ? 'Menu' : 'Meniu'}</span></summary>
      <nav aria-label={en ? 'Mobile navigation' : 'Navigație mobilă'}>
        {link({label: en ? 'Home' : 'Acasă', href: home})}
        {groups.map(group => <div className="mobile-nav-group" key={group.label}>
          <strong>{group.label}</strong>{group.links.map(link)}
        </div>)}
        <Link className="button" href={booking} onClick={closeMenus}>{availability}</Link>
      </nav>
    </details>
  </div>
}
