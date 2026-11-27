/// <reference types="node" />
import { readFileSync } from 'node:fs'
const externalSiteConfig = JSON.parse(readFileSync(new URL('./public/site-config.json', import.meta.url), 'utf8'))
const siteUrl = externalSiteConfig.site?.url || process.env.NUXT_PUBLIC_SITE_URL || ''

export default defineNuxtConfig({
  compatibilityDate: '2025-04-01',
  devtools: { enabled: false },
  modules: ['@nuxtjs/sitemap'],
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN', 'data-theme': 'system' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
      meta: [
        { name: 'theme-color', content: '#f8f7fa' },
        { name: 'color-scheme', content: 'light dark' },
        { name: 'format-detection', content: 'telephone=no' }
      ],
      link: [
        // Prefer a real ICO for Chromium tab icons; PNG is the high-resolution fallback.
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico?v=20261126', sizes: 'any' },
        { rel: 'shortcut icon', type: 'image/x-icon', href: '/favicon.ico?v=20261126' },
        { rel: 'icon', type: 'image/png', href: '/favicon-20261126.png?v=2', sizes: '256x256' },
        { rel: 'apple-touch-icon', type: 'image/png', href: '/apple-touch-icon.png?v=2', sizes: '512x512' },
      ]
    }
  },
  runtimeConfig: {
    public: { siteUrl, brandName: '黑曜网络' }
  },
  site: { url: siteUrl, name: '黑曜网络' },
  sitemap: { sources: ['/api/__sitemap__/urls'], defaults: { changefreq: 'weekly', priority: 0.7 } },
  typescript: { strict: true, typeCheck: true }
})
