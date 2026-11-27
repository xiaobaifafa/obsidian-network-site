import { readFile, readdir } from 'node:fs/promises'
import { resolve } from 'node:path'

const SITE_URL = (process.env.INDEXNOW_SITE_URL || 'https://lxiaohei.com').replace(/\/$/, '')
const SITEMAP_URL = process.env.INDEXNOW_SITEMAP_URL || `${SITE_URL}/sitemap.xml`
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow'

async function main() {
  const publicDir = resolve('public')
  const files = await readdir(publicDir)
  const keyFile = files.find((name) => /^[a-zA-Z0-9-]{8,128}\.txt$/.test(name))
  if (!keyFile) throw new Error('No IndexNow key file found in public/')

  const key = (await readFile(resolve(publicDir, keyFile), 'utf8')).trim()
  const keyFromFilename = keyFile.slice(0, -4)
  if (key !== keyFromFilename) throw new Error('IndexNow key file content does not match its filename')

  const sitemapResponse = await fetch(SITEMAP_URL, { headers: { accept: 'application/xml,text/xml' } })
  if (!sitemapResponse.ok) throw new Error(`Sitemap request failed: HTTP ${sitemapResponse.status} (${SITEMAP_URL})`)
  const xml = await sitemapResponse.text()
  const urls = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)]
    .map((match) => match[1].trim().replaceAll('&amp;', '&'))
    .filter((url) => {
      try {
        const parsed = new URL(url)
        return parsed.protocol === 'https:' && parsed.hostname === new URL(SITE_URL).hostname
      } catch {
        return false
      }
    })

  const uniqueUrls = [...new Set(urls)]
  if (uniqueUrls.length === 0) throw new Error('No valid same-host HTTPS URLs found in sitemap')
  if (uniqueUrls.length > 10000) throw new Error(`Sitemap contains ${uniqueUrls.length} URLs; IndexNow allows at most 10,000 per request`)

  console.log(`Submitting ${uniqueUrls.length} URLs from ${SITEMAP_URL}`)
  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: new URL(SITE_URL).hostname,
      key,
      keyLocation: `${SITE_URL}/${keyFile}`,
      urlList: uniqueUrls
    })
  })

  const responseText = await response.text()
  if (response.status !== 200 && response.status !== 202) throw new Error(`IndexNow rejected the submission: HTTP ${response.status} ${responseText}`)
  console.log(`IndexNow accepted the submission: HTTP ${response.status}`)
  if (response.status === 202) console.log('The key is awaiting verification; this is an accepted submission, not a failure.')
  console.log('Submitted URLs:')
  for (const url of uniqueUrls) console.log(`- ${url}`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
