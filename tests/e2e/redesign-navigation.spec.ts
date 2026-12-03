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

test('v3.1 scenarios are labelled, discoverable and link back to services and tools',async ({page,request})=>{
  test.setTimeout(90000)
  await page.goto('/ghiduri')
  await page.getByRole('button',{name:'Povești ilustrative',exact:true}).click()
  await expect(page.locator('.guide-directory > div:not([hidden])')).toHaveCount(6)
  await page.getByRole('searchbox').fill('primul dans')
  await expect(page.locator('.guide-directory > div:not([hidden])')).toHaveCount(1)
  await page.locator('.guide-directory > div:not([hidden]) a').first().click()
  await expect(page.locator('.scenario-disclosure')).toContainText('Nu descrie un eveniment real')
  await expect(page.locator('.article-actions a[href="/instrumente/planner"]')).toBeVisible()
  await expect(page.locator('article .editorial-body a[href="/nunti-si-ceremonii"]')).toBeVisible()
  const html=await (await request.get('/ghiduri/primul-dans-miri-melodie-live-scenariu')).text()
  expect(html).toContain('/images/ai/v31/wedding.webp')
  await page.goto('/nunti-si-ceremonii')
  await expect(page.locator('.service-guides')).toBeVisible()
  await expect(page.locator('.service-guides a[href^="/ghiduri/"]').first()).toBeVisible()
})

test('compact design uses stronger headings, full photo cards and a shorter desktop hero',async ({page})=>{
  await page.setViewportSize({width:1440,height:900})
  await page.goto('/')
  await page.evaluate(()=>document.fonts.ready)
  const hero=page.locator('.hero.redesigned-hero')
  const box=await hero.boundingBox()
  expect(box?.height).toBeLessThan(470)
  const weight=await page.locator('.hero-title').evaluate(el=>Number(getComputedStyle(el).fontWeight))
  expect(weight).toBeGreaterThanOrEqual(750)
  await expect(page.locator('.events-section .event-card--photo').first()).toBeVisible()
  await page.screenshot({path:test.info().outputPath('v31-homepage-desktop.png'),fullPage:true})
  await page.setViewportSize({width:390,height:844})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.screenshot({path:test.info().outputPath('v31-homepage-mobile.png'),fullPage:true})
})
