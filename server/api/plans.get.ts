import { request as httpsRequest } from 'node:https'
import { lookup } from 'node:dns/promises'
import { readSiteConfig } from '../utils/site-config'

type RawPlan = Record<string, unknown>
const pick = (obj: RawPlan, keys: string[]) => { for (const key of keys) { const value = obj[key]; if (value !== undefined && value !== null && value !== '') return value } return undefined }
const asNumber = (value: unknown): number | null => { if (typeof value === 'number' && Number.isFinite(value)) return value; if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) return Number(value); return null }
const text = (value: unknown) => typeof value === 'string' ? value.trim() : typeof value === 'number' ? String(value) : ''

function requestJson(urlValue: string): Promise<any> {
  return new Promise(async (resolve, reject) => {
    let url: URL
    try { url = new URL(urlValue) } catch { reject(new Error('套餐接口地址不是有效 URL')); return }
    if (url.protocol !== 'https:') { reject(new Error('套餐接口仅允许 HTTPS')); return }
    try {
      const records = await lookup(url.hostname, { all: true, verbatim: true })
      const ipv4 = records.find(record => record.family === 4)
      const options: any = { protocol: 'https:', hostname: ipv4?.address || url.hostname, port: url.port || 443, path: `${url.pathname}${url.search}`, method: 'GET', servername: url.hostname, family: ipv4 ? 4 : 0, headers: { host: url.host, accept: 'application/json', 'user-agent': 'OBSIDIAN-NETWORK-WEBSITE/1.0' } }
      const req = httpsRequest(options, response => {
        const chunks: Buffer[] = []
        let size = 0
        response.on('data', (chunk: Buffer) => { size += chunk.length; if (size > 5 * 1024 * 1024) { req.destroy(new Error('套餐接口响应超过 5MB 限制')); return } chunks.push(chunk) })
        response.on('end', () => {
          const status = response.statusCode || 0
          if (status < 200 || status >= 300) { reject(new Error(`套餐接口 HTTP ${status}`)); return }
          try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))) } catch { reject(new Error('套餐接口返回内容不是有效 JSON')) }
        })
      })
      req.setTimeout(15000, () => req.destroy(new Error('套餐接口连接超时（15 秒）')))
      req.on('error', reject)
      req.end()
    } catch (error) { reject(error) }
  })
}
function unwrap(payload: any): RawPlan[] {
  const candidates = [payload?.data?.data, payload?.data?.plans, payload?.data?.list, payload?.data?.records, payload?.data, payload?.plans, payload?.result]
  for (const value of candidates) if (Array.isArray(value)) return value.filter(item => item && typeof item === 'object') as RawPlan[]
  return []
}
function formatTraffic(value: unknown) {
  const stringValue = text(value)
  if (stringValue && /(gb|tb|mb|gib|tib|mib)/i.test(stringValue)) return stringValue
  const number = asNumber(value)
  if (number === null) return '以套餐说明为准'
  if (number >= 1024 ** 4) return `${(number / 1024 ** 4).toFixed(2).replace(/0+$/, '').replace(/\.$/, '')}TB`
  if (number >= 1024 ** 3) return `${(number / 1024 ** 3).toFixed(0)}GB`
  if (number >= 1024 ** 2) return `${(number / 1024 ** 2).toFixed(0)}MB`
  // XBoard transfer_enable values in this installation are GB units (e.g. 66, 188, 300).
  return `${number}GB`
}
function formatSpeed(value: unknown) { const number = asNumber(value); if (number !== null) return number === 0 ? '不限' : `${number}Mbps`; const stringValue = text(value); return stringValue ? (/mbps|gbps|不限|不限制/i.test(stringValue) ? stringValue : `${stringValue}Mbps`) : '以套餐说明为准' }
function formatDevices(value: unknown, description: string) { if (value === null || value === 0 || value === '0') return '不限'; const stringValue = text(value); if (stringValue) return /不限|无限/i.test(stringValue) ? '不限' : /\d/.test(stringValue) ? `${stringValue} 台` : stringValue; const number = asNumber(value); if (number !== null) return `${number} 台`; if (/不限设备|设备不限|无限设备/.test(description)) return '不限'; return '以套餐说明为准' }
function mapPlan(plan: RawPlan, index: number) {
  const description = text(pick(plan, ['content', 'description', 'desc', 'detail', 'plan_content', 'markdown', 'introduce']))
  const deviceKey = ['device_limit', 'device', 'devices', 'device_count'].find(key => Object.prototype.hasOwnProperty.call(plan, key))
  const price = (value: unknown) => { const number = asNumber(value); return number === null || number < 0 ? null : Number((number / 100).toFixed(2)) }
  return { id: String(pick(plan, ['id', 'plan_id']) ?? index), name: String(pick(plan, ['name', 'plan_name', 'title']) ?? `套餐 ${index + 1}`), monthlyPrice: price(pick(plan, ['month_price', 'monthly_price', 'monthPrice', 'price'])), yearlyPrice: price(pick(plan, ['year_price', 'yearly_price', 'annual_price', 'yearPrice'])), traffic: formatTraffic(pick(plan, ['transfer_enable', 'traffic', 'traffic_limit', 'monthly_traffic'])), speed: formatSpeed(pick(plan, ['speed_limit', 'speed', 'bandwidth_limit'])), devices: formatDevices(deviceKey ? plan[deviceKey] : undefined, description), description }
}
export default defineEventHandler(async (event) => {
  try {
    const config = await readSiteConfig()
    const apiBaseUrl = config.service.plansApiBaseUrl || config.site.url
    if (!apiBaseUrl || !config.service.plansApiPath) throw new Error('请在 config/site-config.json 中设置 service.plansApiBaseUrl 和 service.plansApiPath')
    const endpoint = new URL(config.service.plansApiPath, `${apiBaseUrl}/`).toString()
    const payload = await requestJson(endpoint)
    const status = String(payload?.status ?? 'success').toLowerCase()
    if (!['success', 'ok', 'true'].includes(status)) throw new Error(`套餐接口返回非成功状态：${status}`)
    const rawPlans = unwrap(payload)
    if (!rawPlans.length) throw new Error('接口返回成功，但没有识别到套餐数组')
    const plans = rawPlans.filter(plan => plan.show !== false && plan.show !== 0 && plan.show !== '0' && String(plan.show).toLowerCase() !== 'false').map(mapPlan)
    if (!plans.length) throw new Error('接口返回了套餐，但没有可展示的套餐')
    return { success: true, plans, updatedAt: new Date().toISOString() }
  } catch (error: unknown) {
    // Keep upstream diagnostics in server logs; never expose internal URLs or errors to visitors.
    console.error('[plans] Failed to load live plans:', error)
    setResponseStatus(event, 200)
    return { success: false, plans: [], error: '暂时无法获取实时套餐信息。官网其他内容不受影响，请稍后重试。' }
  }
})
