import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

export interface SiteConfig {
  site: { name: string; brandName: string; url: string; description: string }
  service: { loginUrl: string; purchaseUrl: string; registerUrl: string; loginDomains: string[]; plansApiBaseUrl: string; plansApiPath: string }
}
const fallback: SiteConfig = {
  site: { name: '黑曜网络', brandName: 'OBSIDIAN NETWORK', url: '', description: '' },
  service: { loginUrl: '', purchaseUrl: '', registerUrl: '', loginDomains: [], plansApiBaseUrl: '', plansApiPath: '' }
}
function safePath(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) return ''
  const path = value.trim()
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) return ''
  try { const parsed = new URL(path, 'https://local.invalid'); return parsed.origin === 'https://local.invalid' ? `${parsed.pathname}${parsed.search}` : '' } catch { return '' }
}
function safeUrl(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) return ''
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.toString().replace(/\/$/, '') : '' } catch { return '' }
}
export async function readSiteConfig(): Promise<SiteConfig> {
  const candidates = [
    resolve(process.cwd(), 'config/site-config.json'),
    resolve(process.cwd(), 'public/site-config.json'),
    resolve(process.cwd(), '.output/public/site-config.json')
  ]
  let parsed: any = null
  for (const file of candidates) { try { parsed = JSON.parse(await readFile(file, 'utf8')); break } catch {} }
  if (!parsed || typeof parsed !== 'object') return fallback
  const domains = Array.isArray(parsed.service?.loginDomains) ? parsed.service.loginDomains.map(safeUrl).filter(Boolean) : []
  return {
    site: { name: String(parsed.site?.name || fallback.site.name), brandName: String(parsed.site?.brandName || fallback.site.brandName), url: safeUrl(parsed.site?.url), description: String(parsed.site?.description || '') },
    service: { loginUrl: safeUrl(parsed.service?.loginUrl), purchaseUrl: safeUrl(parsed.service?.purchaseUrl), registerUrl: safeUrl(parsed.service?.registerUrl), loginDomains: domains, plansApiBaseUrl: safeUrl(parsed.service?.plansApiBaseUrl) || safeUrl(process.env.NUXT_PLANS_API_BASE_URL), plansApiPath: safePath(parsed.service?.plansApiPath) }
  }
}
