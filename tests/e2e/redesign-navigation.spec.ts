import { expect,test } from '@playwright/test'

for (const locale of ['ro','en'] as const) {
  test('shared navigation, hubs and planning routes: '+locale, async ({page,request})=>{
    test.setTimeout(120_000)
    const prefix=locale==='en'?'/en':''
    const hubs=locale==='en'?['events','portfolio','resources','faq']:['evenimente','portofoliu','resurse','intrebari-frecvente']
    const checked=new Set<string>()
    for (const width of [360,1440]) {
      await page.setViewportSize({width,height:900})
      for (const path of [...hubs.map(h=>prefix+'/'+h),prefix+'/instrumente/planner',prefix+'/ghiduri',prefix+'/video']) {
        const response=await page.goto(path)
        expect(response?.status()).toBe(200)
        await expect(page.locator('header.global-header')).toHaveCount(1)
        await expect(page.locator('footer.global-footer')).toHaveCount(1)
        await expect(page.locator('main h1')).toHaveCount(1)
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href',new RegExp(path+'$'))
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
        const paths=await page.locator('footer.global-footer a[href^="/"]').evaluateAll(els=>Array.from(new Set(els.map(e=>(e as HTMLAnchorElement).getAttribute('href')!.split('#')[0]).filter(Boolean))))
        for(const target of paths) {
          if (!checked.has(target)) { checked.add(target); expect((await request.get(target)).status(),target).toBeLessThan(400) }
        }
      }
    }
    await page.goto(prefix||'/')
    await page.setViewportSize({width:360,height:800})
    const menu=page.locator('header.global-header .mobile-menu')
    await menu.locator('summary').click()
    await expect(menu.locator('nav')).toBeVisible()
    await menu.locator('a[href="'+prefix+'/instrumente/planner"]').click()
    await expect(page).toHaveURL(new RegExp(prefix+'/instrumente/planner$'))
    await expect(menu).not.toHaveAttribute('open','')
  })
}
test('AI images are visibly disclosed, local and replaceable',async ({page,request})=>{
  await page.goto('/evenimente')
  await expect(page.locator('.ai-disclosure').first()).toHaveText('Imagine generată cu AI')
  for (const kind of ['hero','wedding','baptism','corporate','private','stage','planning']) {
    const response=await request.get('/images/ai/v31/'+kind+'.webp')
    expect(response.ok()).toBe(true)
    expect(response.headers()['content-type']).toContain('image/webp')
    expect((await response.body()).length).toBeGreaterThan(15000)
  }
})
