import Link from 'next/link'
import type { Locale } from '@/lib/site'
export function Breadcrumbs({locale='ro', parents=[], title}: {
  locale?: Locale; parents?: {label:string; href:string}[]; title: string
}) {
  const en = locale === 'en'
  return <nav className="breadcrumbs" aria-label={en ? 'Breadcrumb' : 'Fir de navigare'}>
    <Link href={en ? '/en' : '/'}>{en ? 'Home' : 'Acasă'}</Link>
    {parents.map(parent=><span className="breadcrumb-part" key={parent.href}><span aria-hidden="true">/</span><Link href={parent.href}>{parent.label}</Link></span>)}
    <span aria-hidden="true">/</span><span aria-current="page">{title}</span>
  </nav>
}
