// Serves the public storefront URLs as XML, using the catalog directly so no database is needed.
import { categories, productSeeds } from '#shared/catalog'
import { productPath, salePath, shopPath, siteOrigin } from '#shared/seo'

// The date each route's content last changed — the content change date, not the build or request
// time. Bump the matching entry when that page's content changes.
const pageUpdatedAt: Record<string, string> = {
  '/': '2026-12-01',
  '/shop': '2026-12-01',
  '/about': '2026-12-01',
  '/help': '2026-12-01',
  '/brand': '2026-11-26',
}
// Category, facet and product routes all render the catalog, which last changed on this date.
const catalogUpdatedAt = '2026-11-26'
const lastmodFor = (path: string) => pageUpdatedAt[path] ?? catalogUpdatedAt

const paths = ['/', shopPath(), '/about', '/help', '/brand', salePath,
  ...categories.map(category => shopPath(category.id)),
  ...productSeeds.map(product => productPath(product.id)),
]

export default defineEventHandler((event) => {
  const origin = siteOrigin(useRuntimeConfig(event).public.siteUrl, getRequestURL(event))
  const urls = paths.map(path => {
    const url = `${origin}${path}`.replaceAll('&', '&amp;')
    return `  <url><loc>${url}</loc><lastmod>${lastmodFor(path)}</lastmod></url>`
  })
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
})
