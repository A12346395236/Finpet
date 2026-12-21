import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { STORAGE_KEY } from '../src/data/model.js'

const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const base = process.env.FINPET_URL || 'http://127.0.0.1:5174'
const output = new URL(process.env.FINPET_REPORT_DIR || '../verification/phase4/', import.meta.url)
await fs.mkdir(output, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
const page = await context.newPage()
const errors = [], warnings = [], consoleErrors = [], results = [], contrast = []
page.on('pageerror', error => errors.push(error.message))
page.on('console', message => {
  if (message.type() === 'error') consoleErrors.push(message.text())
  if (['error', 'warning'].includes(message.type()) && /unique.*key|react.*error|invalid.*dom|hydration/i.test(message.text())) warnings.push(message.text())
})
let stage = 'responsive pages'
const done = (name, detail = {}) => { results.push({ test: name, status: 'pass', ...detail }); console.log('PASS ' + name) }
const open = async route => { const r = await page.goto(base + route, { waitUntil: 'domcontentloaded' }); assert.equal(r.status(), 200); await page.locator('h1').waitFor() }
const snap = async name => page.screenshot({ path: fileURLToPath(new URL(name + '.png', output)), fullPage: true })
const dialog = () => page.getByRole('dialog')
const stored = () => page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
const routes = ['/', '/features', '/about', '/faq', '/security', '/app/dashboard', '/app/health', '/app/medical', '/app/expenses']

// A rendered-text check, not a substitute for an assistive-technology audit.
async function textContrast(scope = 'main') {
  return page.locator(scope).evaluate(root => {
    const rgb = color => (color.match(/[\d.]+/g) || []).map(Number)
    const luminance = color => color.slice(0, 3).map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0)
    const issues = []
    for (const e of root.querySelectorAll('*')) {
      if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || e.closest('.sr-only,.logo,[aria-hidden="true"],.chart-tooltip')) continue
      const style = getComputedStyle(e), rect = e.getBoundingClientRect()
      if (!rect.width || !rect.height || style.visibility === 'hidden' || style.display === 'none') continue
      let background
      for (let a = e; a; a = a.parentElement) {
        const color = rgb(getComputedStyle(a).backgroundColor)
        if (color.length >= 3 && (color[3] === undefined || color[3] > .95)) { background = color; break }
      }
      background ||= [255, 255, 255]
      const foreground = rgb(e.tagName.toLowerCase() === 'text' ? style.fill : style.color)
      if (foreground.length < 3) continue
      const ratio = (Math.max(luminance(foreground), luminance(background)) + .05) / (Math.min(luminance(foreground), luminance(background)) + .05)
      const size = parseFloat(style.fontSize), large = size >= 24 || (size >= 18.66 && parseInt(style.fontWeight) >= 700)
      if (ratio < (large ? 3 : 4.5)) issues.push({ text: e.textContent.trim().slice(0, 80), ratio: Number(ratio.toFixed(2)), size })
    }
    return issues
  })
}

try {
  for (const width of process.env.FINPET_SKIP_LAYOUT ? [] : [1440, 1200, 1024, 768, 480, 390, 375]) {
    await page.setViewportSize({ width, height: 1000 })
    for (const route of routes) {
      stage = `layout ${width} ${route}`
      await open(route)
      await page.locator('.line-chart svg').first().waitFor({ timeout: 300 }).catch(() => {})
      const issues = await page.evaluate(() => {
        const visible = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          smallButtons: [...document.querySelectorAll('button,a.button,summary')].filter(visible).filter(e => { const r = e.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5 }).map(e => e.textContent.trim()),
          images: [...document.images].filter(e => !e.hasAttribute('alt') || (e.complete && !e.naturalWidth)).map(e => e.src),
          labels: [...document.querySelectorAll('input,select,textarea')].filter(visible).filter(e => !e.labels?.length && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby')).map(e => e.outerHTML),
          charts: [...document.querySelectorAll('.line-chart>svg')].filter(visible).filter(e => e.clientWidth > e.parentElement.clientWidth + 1).length,
        }
      })
      assert.ok(issues.overflow <= 1, JSON.stringify(issues))
      for (const key of ['smallButtons', 'images', 'labels']) assert.deepEqual(issues[key], [], key)
      assert.equal(issues.charts, 0)
      assert.equal(await page.locator('h1').count(), 1)
      assert.equal(await page.locator('.logo-dot').count(), 0)
      if (route.startsWith('/app/')) {
        assert.equal(await page.locator('.app-mobile-nav').isVisible(), width <= 760)
        assert.equal(await page.locator('.app-sidebar').isVisible(), width > 760)
        const nav = width <= 760 ? '.app-mobile-nav' : '.app-sidebar'
        assert.equal(await page.locator(`${nav} a[aria-current=page]`).getAttribute('href'), route)
      }
      if ([375, 1440].includes(width)) {
        const issues = await textContrast()
        contrast.push({ route, width, issues })
        assert.deepEqual(issues, [], `contrast ${route} ${width}`)
        await snap(`${width}-${route.split('/').at(-1) || 'home'}`)
      }
      done(stage)
    }
  }

  stage = 'keyboard navigation, active links and focus indicators'
  await page.setViewportSize({ width: 390, height: 844 })
  await open('/features')
  const menu = page.getByRole('button', { name: '開啟導覽選單' })
  await menu.focus(); await page.keyboard.press('Enter')
  assert.equal(await page.getByRole('navigation', { name: '品牌官網導覽' }).isVisible(), true)
  assert.equal(await page.locator('#brand-nav a[aria-current=page]').getAttribute('href'), '/features')
  await page.keyboard.press('Escape')
  assert.equal(await menu.evaluate(e => e === document.activeElement), true)
  assert.ok(parseFloat(await menu.evaluate(e => getComputedStyle(e).outlineWidth)) >= 2)
  await open('/faq')
  const faq = page.getByRole('button', { name: /如何新增寵物/ })
  const expanded = await faq.getAttribute('aria-expanded')
  await faq.focus(); await page.keyboard.press('Enter')
  assert.notEqual(await faq.getAttribute('aria-expanded'), expanded)
  await page.getByRole('searchbox').fill('沒有這個示範問題')
  await page.getByRole('button', { name: '顯示全部問題' }).click()
  assert.equal(await page.getByRole('searchbox').inputValue(), '')
  done(stage)

  stage = 'mobile forms, labels, focus trap, Escape and background isolation'
  for (const width of [375, 390, 480]) {
    await page.setViewportSize({ width, height: 844 })
    for (const [route, label] of [['dashboard','新增寵物'],['health','新增健康紀錄'],['medical','新增醫療紀錄'],['expenses','記一筆支出']]) {
      await open('/app/' + route)
      const trigger = page.getByRole('button', { name: label, exact: true }).first()
      await trigger.click(); await dialog().waitFor()
      assert.equal(await page.locator('#root').evaluate(e => e.inert), true)
      assert.equal(await page.locator('body').evaluate(e => e.style.overflow), 'hidden')
      const columns = await dialog().locator('.form-grid').evaluate(e => getComputedStyle(e).gridTemplateColumns.split(' ').length)
      assert.equal(columns, 1)
      assert.deepEqual(await textContrast('[role=dialog]'), [])
      const bounds = await dialog().boundingBox()
      assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width + 1)
      const targets = dialog().locator('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]').filter({ visible: true })
      await targets.last().focus(); await page.keyboard.press('Tab')
      assert.equal(await targets.first().evaluate(e => e === document.activeElement), true)
      await page.keyboard.press('Shift+Tab')
      assert.equal(await targets.last().evaluate(e => e === document.activeElement), true)
      if (width === 375) await snap(`375-form-${route}`)
      await page.keyboard.press('Escape')
      assert.equal(await dialog().count(), 0)
      assert.equal(await page.locator('#root').evaluate(e => e.inert), false)
      assert.equal(await trigger.evaluate(e => e === document.activeElement), true)
      assert.equal(await page.locator('body').evaluate(e => e.style.overflow), '')
    }
  }
  done(stage, { forms: 12 })

  stage = 'modal route-unmount cleanup'
  await open('/app/dashboard')
  await page.locator('.app-mobile-nav').getByRole('link', { name: '寵物健康' }).click()
  await page.getByRole('button', { name: '新增健康紀錄', exact: true }).first().click()
  await dialog().waitFor()
  await page.goBack()
  await page.locator('h1').waitFor()
  assert.equal(await dialog().count(), 0)
  assert.equal(await page.locator('#root').evaluate(e => e.inert), false)
  assert.equal(await page.locator('body').evaluate(e => e.style.overflow), '')
  done(stage)

  stage = 'responsive chart keyboard tooltip and equivalent numeric table'
  await open('/app/health')
  const chart = page.locator('.health-charts .line-chart').first()
  const point = chart.locator('.chart-point').last()
  await point.focus()
  assert.equal(await chart.getByRole('tooltip').isVisible(), true)
  await page.keyboard.press('Escape')
  assert.equal(await chart.getByRole('tooltip').count(), 0)
  await chart.locator('summary').focus(); await page.keyboard.press('Enter')
  assert.equal(await chart.locator('details').getAttribute('open'), '')
  assert.equal(await chart.locator('tbody tr').count(), await chart.locator('.chart-point').count())
  assert.ok((await chart.locator('tbody').textContent()).includes('kg'))
  done(stage)

  stage = 'independent portfolio demo pet switch, tabs and partial health data'
  await open('/')
  const before = await stored()
  const demo = page.locator('.showcase')
  await demo.getByRole('button', { name: /麻糬/ }).click()
  assert.ok((await demo.getByRole('tabpanel').getAttribute('aria-label')).includes('麻糬'))
  await demo.getByRole('button', { name: '新增示範量測' }).click()
  await dialog().getByRole('button', { name: '加入獨立示範' }).click()
  await dialog().getByRole('alert').waitFor()
  await dialog().getByLabel('心率（bpm）', { exact: true }).fill('91')
  await dialog().getByRole('button', { name: '加入獨立示範' }).click()
  assert.ok((await demo.locator('.line-chart svg').getAttribute('aria-label')).includes('91'))
  assert.equal(await stored(), before)
  await demo.getByRole('tab', { name: '健康圖表' }).focus()
  await page.keyboard.press('ArrowRight')
  assert.equal(await demo.getByRole('tab', { name: '醫療紀錄' }).getAttribute('aria-selected'), 'true')
  done(stage)

  stage = 'portfolio medical create/details and expense validation/statistics'
  await demo.getByRole('button', { name: '新增示範就醫' }).click()
  await dialog().getByLabel('示範院所').fill('作品集示範院所')
  await dialog().getByLabel('示範就醫原因').fill('操作展示檢查')
  await dialog().getByLabel('示範備註').fill('不含真實個人醫療資訊')
  await dialog().getByRole('button', { name: '加入獨立示範' }).click()
  await demo.getByRole('button', { name: '查看示範操作展示檢查' }).click()
  assert.ok((await dialog().textContent()).includes('不含真實個人醫療資訊'))
  await page.keyboard.press('Escape')
  await demo.getByRole('tab', { name: '支出統計' }).click()
  const amount = async () => Number((await demo.locator('.showcase-total .sr-only').textContent()).replace(/[^\d.]/g, ''))
  const initial = await amount()
  await demo.getByRole('button', { name: '新增示範支出' }).click()
  await dialog().getByLabel('示範支出名稱').fill('示範食品')
  await dialog().getByLabel('示範金額').fill('-20')
  await dialog().getByRole('button', { name: '加入獨立示範' }).click()
  assert.equal(await dialog().count(), 1)
  assert.equal(await dialog().getByLabel('示範金額').evaluate(e => e.checkValidity()), false)
  await dialog().getByLabel('示範金額').fill('199.99')
  await dialog().getByRole('button', { name: '加入獨立示範' }).click()
  assert.equal(await amount(), initial + 199.99)
  assert.equal(await stored(), before)
  await demo.getByRole('button', { name: '重設示範' }).click()
  assert.equal(await demo.getByRole('tab', { name: '健康圖表' }).getAttribute('aria-selected'), 'true')
  assert.equal(await demo.getByRole('button', { name: /阿肥/ }).getAttribute('aria-pressed'), 'true')
  assert.equal(await stored(), before)
  await demo.screenshot({ path: fileURLToPath(new URL('375-portfolio-demo.png', output)) })
  done(stage)

  stage = 'demo anchor, redirect and invalid route recovery'
  await open('/features')
  await page.locator('a[href="/#platform-demo"]').click()
  await page.waitForURL('**/#platform-demo')
  assert.ok(Math.abs((await demo.boundingBox()).y) < 650)
  await open('/app')
  assert.equal(new URL(page.url()).pathname, '/app/dashboard')
  for (const route of ['/not-a-page', '/app/not-a-page']) {
    await open(route)
    assert.ok((await page.locator('main').textContent()).includes('404'))
    await page.getByRole('link', { name: '返回首頁' }).click()
    await page.waitForURL(base + '/')
  }
  done(stage)

  stage = 'reduced-motion and animated final values'
  await open('/app/dashboard')
  assert.equal(await page.locator('.page-view').evaluate(e => getComputedStyle(e).animationName), 'none')
  for (const el of await page.locator('.animated-value').all()) {
    assert.equal(await el.locator('[aria-hidden]').textContent(), await el.locator('.sr-only').textContent())
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await open('/app/dashboard')
  assert.equal(await page.locator('.page-view').evaluate(e => getComputedStyle(e).animationName), 'page-appear')
  await page.waitForTimeout(750)
  for (const el of await page.locator('.animated-value').all()) {
    if (await el.isVisible()) assert.equal(await el.locator('[aria-hidden]').textContent(), await el.locator('.sr-only').textContent())
  }
  await page.getByRole('button', { name: '新增寵物', exact: true }).first().click()
  await dialog().waitFor()
  await page.keyboard.press('Escape')
  const ghost = page.locator('.modal-exit-ghost')
  if (await ghost.count()) {
    assert.equal(await ghost.getAttribute('aria-hidden'), 'true')
    assert.equal(await ghost.evaluate(e => e.inert), true)
    assert.equal(await ghost.evaluate(e => getComputedStyle(e).pointerEvents), 'none')
  }
  await page.waitForTimeout(200)
  assert.equal(await ghost.count(), 0)
  assert.equal(await page.locator('#root').evaluate(e => e.inert), false)
  done(stage)
  assert.deepEqual(errors, [])
  assert.deepEqual(warnings, [])
  assert.deepEqual(consoleErrors, [])
  await fs.writeFile(new URL('results.json', output), JSON.stringify({ checkedAt: new Date().toISOString(), base, results, contrast, runtimeErrors: errors, consoleErrors, reactWarnings: warnings, note: 'Chrome viewport emulation; no physical-device or screen-reader certification.' }, null, 2))
  console.log(`PASS: ${results.length} phase 4 checks, no runtime errors or React key warnings`)
} catch (error) {
  console.error('FAILED at: ' + stage)
  await snap('failure').catch(() => {})
  throw error
} finally { await browser.close() }
