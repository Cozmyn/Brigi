import type { EvergreenGuide } from './evergreen-guides'
export const scenarioGuides:EvergreenGuide[]=[]
export const isScenarioGuide=(slug:string)=>scenarioGuides.some(guide=>guide.slug===slug)
