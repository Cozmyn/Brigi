import { HubPage, hubMetadata } from '@/components/site/HubPages'
export const dynamic = 'force-dynamic'
export const generateMetadata = () => hubMetadata('en', 'resources')
export default function Page() { return <HubPage locale="en" kind="resources"/> }
