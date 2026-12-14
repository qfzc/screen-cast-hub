import type { Connect, HtmlTagDescriptor, Plugin } from 'vite'

const pages = [
  {
    path: '/', lang: 'zh-Hans', locale: 'zh_CN',
    title: 'Screen Cast Hub 智屏管理系统 | Android TV 开源数字标牌与多屏管理',
    description: '用 Screen Cast Hub 集中管理门店和展厅的 Android TV 数字标牌。通过浏览器绑定设备、编排播放列表，远程发布图片、视频和 PDF，电视下载后即可本地循环播放。',
    imageAlt: 'Screen Cast Hub 在电视上切换山景与城市夜景'
  },
  {
    path: '/en/', lang: 'en', locale: 'en_US',
    title: 'Screen Cast Hub | Open-Source Digital Signage for Android TV',
    description: 'Manage Android TV screens in stores and showrooms with Screen Cast Hub. Build playlists, publish images, videos and PDFs remotely, and play downloaded media offline.',
    imageAlt: 'Screen Cast Hub switching between a mountain lake and a city skyline on TV'
  }
]

function siteOrigin(value?: string) {
  // A self-hosted installation may have no public origin. Never point it at another deployment.
  if (!value) return ''
  const url = new URL(value)
  if (!['http:', 'https:'].includes(url.protocol) || /[&"'<>]/.test(url.host) || url.username || url.password ||
      url.pathname !== '/' || url.search || url.hash) {
    throw new Error('VITE_SITE_URL must be an HTTP(S) origin without credentials, a path, query or fragment')
  }
  return url.origin
}

function pageHead(page: typeof pages[number], origin: string): HtmlTagDescriptor[] {
  const url = origin + page.path
  const image = origin + '/tv-playback.jpg'
  const alternates = pages.map(({ lang, path }) => ({ hreflang: lang, href: origin + path }))
  alternates.push({ hreflang: 'x-default', href: origin + '/en/' })
  const social = {
    'og:type': 'website',
    'og:site_name': 'Screen Cast Hub',
    'og:title': page.title,
    'og:description': page.description,
    'og:url': url,
    'og:locale': page.locale,
    'og:image': image,
    'og:image:alt': page.imageAlt,
    'twitter:card': 'summary_large_image',
    'twitter:title': page.title,
    'twitter:description': page.description,
    'twitter:image': image,
    'twitter:image:alt': page.imageAlt
  }

  return [
    { tag: 'title', children: page.title },
    { tag: 'meta', attrs: { name: 'description', content: page.description } },
    { tag: 'link', attrs: { rel: 'canonical', href: url } },
    ...alternates.map(attrs => ({ tag: 'link', attrs: { rel: 'alternate', ...attrs } })),
    ...Object.entries(social).map(([key, content]) => ({
      tag: 'meta', attrs: { [key.startsWith('og:') ? 'property' : 'name']: key, content }
    })),
    ...pages.filter(other => other !== page).map(other => ({
      tag: 'meta', attrs: { property: 'og:locale:alternate', content: other.locale }
    })),
    {
      tag: 'script',
      attrs: { type: 'application/ld+json' },
      children: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'Screen Cast Hub',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Android TV, Web',
        inLanguage: page.lang,
        description: page.description,
        url,
        image
      }).replace(/</g, '\\u003c')
    }
  ]
}

// Keep dev and preview aligned with docker/default.conf. Unknown URLs should return 404.
const adminPath = /^\/(login|dashboard|device(\/(list|\d+(\/content)?))?|material(\/(list|upload))?|publish(\/(create|records))?)\/?$/
const routePages: Connect.NextHandleFunction = (req, res, next) => {
  const path = req.url?.split('?')[0] || '/'
  if (adminPath.test(path)) req.url = '/admin.html'
  if (path === '/en') {
    res.writeHead(301, { Location: '/en/' })
    return res.end()
  }
  next()
}

export function sitePlugin(siteUrl?: string): Plugin {
  const origin = siteOrigin(siteUrl)
  const files: Record<string, string> = {
    'robots.txt': 'User-agent: *\nDisallow: /api/\nDisallow: /swagger-ui/\nDisallow: /v3/api-docs\n'
  }
  if (origin) {
    files['robots.txt'] += `Sitemap: ${origin}/sitemap.xml\n`
    files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(page => `  <url><loc>${origin}${page.path}</loc></url>`).join('\n')}
</urlset>\n`
  }

  return {
    name: 'screen-cast-hub-site',
    configResolved(config) {
      if (config.command === 'build' && !origin) {
        config.logger.info('Set VITE_SITE_URL for absolute SEO links and sitemap.xml on public deployments.')
      }
    },
    transformIndexHtml(_html, { path }) {
      const page = pages.find(page => path === page.path + 'index.html')
      if (page) return pageHead(page, origin).map(tag => ({ ...tag, injectTo: 'head' as const }))
    },
    generateBundle() {
      for (const [fileName, source] of Object.entries(files)) {
        this.emitFile({ type: 'asset', fileName, source })
      }
    },
    configureServer({ middlewares }) {
      middlewares.use(routePages)
      for (const [name, content] of Object.entries(files)) {
        middlewares.use('/' + name, (_req, res) => {
          res.setHeader('Content-Type', name.endsWith('.xml') ? 'application/xml' : 'text/plain')
          res.end(content)
        })
      }
    },
    configurePreviewServer({ middlewares }) {
      middlewares.use(routePages)
    }
  }
}
