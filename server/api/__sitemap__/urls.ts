import { pageList } from '../../../data/pages'
import { readSiteConfig } from '../../utils/site-config'
export default defineSitemapEventHandler(async () => {
  const config = await readSiteConfig()
  const base = config.site.url.replace(/\/$/, '')
  const absolute = (path: string) => base ? `${base}${path}` : path
  return [
    { loc: absolute('/'), changefreq: 'weekly' as const, priority: 1 },
    ...pageList.map(page => ({ loc: absolute(`/${page.slug}`), changefreq: 'monthly' as const, priority: (page.slug.includes('policy') || page.slug === 'terms' ? 0.4 : 0.8) as 0.4 | 0.8 }))
  ]
})
