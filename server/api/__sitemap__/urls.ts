import { pageList } from '../../../data/pages'
import { readSiteConfig } from '../../utils/site-config'
export default defineSitemapEventHandler(async () => {
  const config = await readSiteConfig()
  const base = config.site.url.replace(/\/$/, '')
  const absolute = (path: string) => base ? `${base}${path}` : path
  return [
    { loc: absolute('/'), changefreq: 'weekly' as const, priority: 1 },
    { loc: absolute('/en'), changefreq: 'weekly' as const, priority: 0.9 },
    ...pageList.flatMap(page => {
      const priority = (page.slug.includes('policy') || page.slug === 'terms' ? 0.4 : 0.8) as 0.4 | 0.8
      return [
        { loc: absolute(`/${page.slug}`), changefreq: 'monthly' as const, priority },
        { loc: absolute(`/en/${page.slug}`), changefreq: 'monthly' as const, priority }
      ]
    })
  ]
})
