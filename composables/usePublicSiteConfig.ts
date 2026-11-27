export interface PublicSiteConfig {
  site: { name: string; brandName: string; url: string; description: string }
  service: { loginUrl: string; purchaseUrl: string; registerUrl: string; loginDomains: string[]; plansApiPath: string }
}

const emptyConfig: PublicSiteConfig = {
  site: { name: '黑曜网络', brandName: 'OBSIDIAN NETWORK', url: '', description: '' },
  service: { loginUrl: '', purchaseUrl: '', registerUrl: '', loginDomains: [], plansApiPath: '' }
}

export function usePublicSiteConfig() {
  return useFetch<PublicSiteConfig>('/api/site-config', {
    key: 'site-config',
    server: true,
    default: () => emptyConfig
  })
}
