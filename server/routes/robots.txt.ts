import { readSiteConfig } from '../utils/site-config'

export default defineEventHandler(async (event) => {
  const config = await readSiteConfig()
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  const sitemap = config.site.url ? `Sitemap: ${config.site.url.replace(/\/$/, '')}/sitemap.xml\n` : ''
  return `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /_nuxt/\nDisallow: /cdn-cgi/\n${sitemap}`
})
