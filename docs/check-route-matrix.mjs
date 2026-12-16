// Run after pnpm build from this checkout. No provider or external assets.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'

const sample = [
  ['/ecommerce/orders', 'heading', 'Orders'],
  ['/dashboards/payment/transactions', 'heading', 'Transactions'],
  ['/dashboards/real-estate/list', 'heading', 'Properties'],
  ['/dashboards/sales', 'heading', 'Sales Dashboard'],
  ['/dashboards/crm', 'heading', 'CRM Dashboard'],
  ['/dashboards/hr', 'heading', 'People & HR Operations'],
  ['/apps/ai-chat', 'textbox', 'AI prompt input'],
  ['/apps/ai-chat-v2', 'textbox', 'Thread prompt input'],
]
const mapXml = readFileSync(new URL('../DEVELOPMENT-MAP.xml', import.meta.url), 'utf8')
const paginationConsumers = [...mapXml.matchAll(/<page\b[^>]*url="([^"]+)"[\s\S]*?<\/page>/g)]
  .filter((match) => match[0].includes('<uses ref="table-pagination"'))
  .map((match) => match[1])
const paginatedSample = sample.slice(0, 6).map(([path]) => path)
for (const path of paginatedSample) {
  assert.ok(paginationConsumers.includes(path), `${path} is not a table-pagination consumer in DEVELOPMENT-MAP.xml`)
}
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = new URL(server.resolvedUrls.local[0]).origin
let browser
let count = 0
try {
  browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
  })
  const modes = ['light', 'dark'].flatMap((theme) =>
    ['ltr', 'rtl'].map((direction) => [theme, direction])
  )
  for (const width of [390, 768, 1366, 1440, 1536]) {
    for (const [colorScheme, direction] of modes) {
      const page = await browser.newPage({
        colorScheme,
        viewport: { width, height: 900 },
      })
      page.setDefaultTimeout(10000)
      await page.context().addCookies([{ name: 'dir', value: direction, url: origin }])
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.route('**/*', (route) =>
        new URL(route.request().url()).origin === origin
          ? route.continue()
          : route.abort()
      )
      for (const [path, role, name] of sample) {
        await page.goto(origin + path)
        await page.getByRole(role, { name, exact: true }).waitFor()
        await page.locator(`html.${colorScheme}[dir="${direction}"]`).waitFor()
        const overflow = await page.evaluate(async () => {
          await document.fonts.ready
          await new Promise(requestAnimationFrame)
          return document.documentElement.scrollWidth - innerWidth
        })
        assert.equal(overflow, 0, `${path} ${width} ${colorScheme} ${direction}: overflow ${overflow}px`)
        assert.deepEqual(errors, [], `${path}: ${errors.join('; ')}`)
        count++
      }
      console.log(`PASS ${width}px ${colorScheme} ${direction}: ${sample.length} routes`)
      await page.close()
    }
  }
  const untestedConsumers = paginationConsumers.filter((path) => !paginatedSample.includes(path))
  console.log(`${count} route checks: visible landmark, theme, direction, width and runtime errors`)
  console.log(`table-pagination consumers sampled: ${paginatedSample.length}/${paginationConsumers.length}; untested: ${untestedConsumers.join(', ')}`)
} finally {
  await browser?.close()
  await server.close()
}
