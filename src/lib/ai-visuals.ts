import type { Locale } from './site'

export type VisualKind = 'wedding'|'baptism'|'corporate'|'private'|'stage'|'planning'|'hero'
const visuals: Record<VisualKind,{width:number;height:number;ro:string;en:string}> = {
  wedding: {width:764,height:337,ro:'Miri dansând la o recepție cu flori și lumini calde',en:'Couple dancing at a warmly lit wedding reception'},
  baptism: {width:764,height:337,ro:'Botoșei de bebeluș, trandafiri și lumânări la un botez',en:'Baby booties, roses and candles for a christening'},
  corporate: {width:764,height:337,ro:'Sală de gală cu mese festive și scenă iluminată',en:'Gala venue with festive tables and an illuminated stage'},
  private: {width:764,height:337,ro:'Invitați ciocnind pahare la o petrecere elegantă',en:'Guests raising glasses at an elegant private celebration'},
  stage: {width:764,height:338,ro:'Microfon pe scenă cu lumini aurii și burgundy',en:'Microphone on a stage with golden and burgundy lighting'},
  planning: {width:764,height:338,ro:'Agendă deschisă, flori și cafea pentru planificarea unui eveniment',en:'Open notebook, flowers and coffee for event planning'},
  hero: {width:900,height:254,ro:'Scenă ilustrativă cu o vocalistă fictivă, nu o fotografie a Brigittei',en:'Illustrative scene with a fictional vocalist, not a photograph of Brigitta'},
}
export function illustrationFor(kind:VisualKind,locale:Locale='ro') {
  const visual=visuals[kind]
  const label=locale==='en'?'AI-generated illustration':'Imagine ilustrativă generată cu AI'
  return {src:'/images/ai/v31/'+kind+'.webp',alt:visual[locale]+' — '+label,
    width:visual.width,height:visual.height,caption:label}
}
export function eventVisual(slug:string):VisualKind {
  if ((/botez|christen|baptism/.test(slug) || slug==='ceremony')) return 'baptism'
  if (/corporate|gala/.test(slug)) return 'corporate'
  if (/privat|anivers|anniversary|party|other/.test(slug)) return 'private'
  if (/nunt|wedding|ceremon|cununie|miri|dans/.test(slug)) return 'wedding'
  return 'stage'
}
export function guideVisual(slug:string):VisualKind {
  if (/dj|sunet|sonorizare|repertoriu/.test(slug)) return 'stage'
  const kind=eventVisual(slug)
  return kind==='stage'?'planning':kind
}
