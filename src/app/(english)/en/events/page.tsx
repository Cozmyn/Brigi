import { HubPage, hubMetadata } from '@/components/site/HubPages'
export const dynamic = 'force-dynamic'
export const generateMetadata = () => hubMetadata('en', 'events')
export default function Page() { return <HubPage locale="en" kind="events"/> }
