import { readSiteConfig } from '../utils/site-config'

export default defineEventHandler(async () => {
  const config = await readSiteConfig()
  // Only expose browser-required settings. Upstream API hosts and paths stay server-side.
  return {
    site: config.site,
    service: {
      loginUrl: config.service.loginUrl,
      purchaseUrl: config.service.purchaseUrl,
      registerUrl: config.service.registerUrl,
      loginDomains: config.service.loginDomains
    }
  }
})
