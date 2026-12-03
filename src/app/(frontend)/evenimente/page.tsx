import { HubPage, hubMetadata } from '@/components/site/HubPages'
export const dynamic = 'force-dynamic'
export const generateMetadata = () => hubMetadata('ro', 'events')
export default function Page() { return <HubPage locale="ro" kind="events"/> }
