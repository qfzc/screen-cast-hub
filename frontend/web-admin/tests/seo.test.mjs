import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { build, preview } from 'vite'

const origin = 'https://screens.example:8443'
const outDir = await mkdtemp(join(tmpdir(), 'screen-cast-hub-'))
let server
let base

before(async () => {
  // Read the deployed HTML over HTTP without running any client-side code.
  process.env.VITE_SITE_URL = origin + '/'
  const config = { logLevel: 'error', build: { outDir, emptyOutDir: true } }
  await build(config)
  server = await preview({ ...config, preview: { host: '127.0.0.1', port: 0 } })
  base = 'http://127.0.0.1:' + server.httpServer.address().port
})

after(async () => {
  server?.httpServer.close()
  await rm(outDir, { recursive: true, force: true })
})

async function read(path) {
  const response = await fetch(base + path, { redirect: 'manual' })
  assert.equal(response.status, 200, path)
  return response.text()
}

test('each language has crawlable content and reciprocal, absolute alternate links', async () => {
  for (const [path, locale, term] of [['/', 'zh-CN', '数字标牌'], ['/en/', 'en-US', 'digital signage']]) {
    const html = await read(path)
    assert.ok(html.includes(`<html lang="${locale}">`))
    assert.match(html, new RegExp(`<title>[^<]*${term}`, 'i'))
    assert.match(html, /<meta name="description" content="[^"]+">/)
    assert.equal(html.match(/<h1>/g)?.length, 1)
    assert.ok(html.split('<h1>')[1].split('</h1>')[0].includes(term))
    assert.ok(html.includes(`href="/login?lang=${locale}"`))
    assert.doesNotMatch(html, /noindex|\/assets\/admin-/)
    assert.ok(html.includes(`rel="canonical" href="${origin}${path}"`))
    for (const [lang, url] of [['zh-Hans', '/'], ['en', '/en/'], ['x-default', '/en/']]) {
      assert.ok(html.includes(`hreflang="${lang}" href="${origin}${url}"`))
    }
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)[1])
    assert.equal(schema.url, origin + path)
    assert.equal(schema['@type'], 'SoftwareApplication')
    assert.ok(html.includes(`property="og:url" content="${schema.url}"`))
    assert.ok(html.includes(`name="twitter:image" content="${schema.image}"`))
    assert.equal(new URL(schema.image).origin, origin)
    const image = await fetch(base + new URL(schema.image).pathname)
    assert.match(image.headers.get('content-type'), /^image\//)
    await image.body.cancel()
  }
})

test('robots and sitemap list only public URLs for this deployment', async () => {
  assert.ok((await read('/robots.txt')).includes(`Sitemap: ${origin}/sitemap.xml`))
  const sitemap = await read('/sitemap.xml')
  const urls = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), match => match[1])
  assert.deepEqual(urls.sort(), [origin + '/', origin + '/en/'])
})

test('console deep links stay noindex and missing pages return a real 404', async () => {
  for (const path of ['/login?redirect=/dashboard', '/dashboard', '/device/list', '/device/42',
    '/device/42/content', '/material/list', '/material/upload', '/publish/create', '/publish/records']) {
    const html = await read(path)
    assert.match(html, /name="robots" content="noindex/)
    assert.doesNotMatch(html, /canonical|hreflang|application\/ld\+json/)
  }
  const redirect = await fetch(base + '/en', { redirect: 'manual' })
  assert.equal(redirect.status, 301)
  assert.equal(redirect.headers.get('location'), '/en/')
  for (const path of ['/missing', '/en/missing', '/missing.jpg']) {
    assert.equal((await fetch(base + path)).status, 404)
  }
})
