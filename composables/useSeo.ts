import type { Ref } from 'vue'
export function usePageSeo(title: string | Ref<string>, description: string | Ref<string>, path: string | Ref<string> = '/') {
  const runtime = useRuntimeConfig()
  const { data: siteConfig } = usePublicSiteConfig()
  const { locale } = useSitePreferences()
  const titleValue = computed(() => unref(title))
  const descriptionValue = computed(() => unref(description))
  const pathValue = computed(() => unref(path))
  const brand = computed(() => siteConfig.value?.site.name || '黑曜网络')
  const baseUrl = computed(() => String(siteConfig.value?.site.url || runtime.public.siteUrl || '').replace(/\/$/, ''))
  const canonical = computed(() => `${baseUrl.value}${pathValue.value}`)
  useSeoMeta({
    title: () => `${titleValue.value}｜${brand.value}`,
    description: () => descriptionValue.value,
    ogTitle: () => `${titleValue.value}｜${brand.value}`,
    ogDescription: () => descriptionValue.value,
    ogType: 'website',
    ogUrl: () => canonical.value,
    ogSiteName: () => brand.value,
    ogLocale: () => locale.value === 'zh' ? 'zh_CN' : 'en_US',
    ogImage: () => siteConfig.value?.site.url ? `${siteConfig.value.site.url.replace(/\/$/, '')}/brand-icon.png` : undefined,
    ogImageAlt: () => `${brand.value} brand mark`,
    twitterCard: 'summary_large_image',
    robots: 'index,follow'
  })
  useHead(() => ({ link: [{ rel: 'canonical', href: canonical.value }] }))
}
