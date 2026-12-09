export type SiteLocale = 'zh' | 'en'

function isEnglishPath(path: string): boolean {
  return path === '/en' || path.startsWith('/en/')
}

function localizedPath(path: string, locale: SiteLocale): string {
  const withoutLocale = path.replace(/^\/en(?=\/|$)/, '') || '/'
  if (locale === 'zh') return withoutLocale
  return withoutLocale === '/' ? '/en' : `/en${withoutLocale}`
}

export function useSitePreferences() {
  const route = useRoute()
  const localeCookie = useCookie<SiteLocale>('lxh-locale', { default: () => 'zh', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 })
  // The URL is authoritative for language so crawlers and direct visitors receive
  // stable, independently indexable Chinese and English documents.
  const locale = useState<SiteLocale>('lxh-locale-state', () => isEnglishPath(route.path) ? 'en' : 'zh')

  watch(() => route.path, path => {
    locale.value = isEnglishPath(path) ? 'en' : 'zh'
  }, { immediate: true })

  watch(locale, value => { localeCookie.value = value })

  const localePath = (path: string) => localizedPath(path, locale.value)
  const toggleLocale = () => {
    const targetLocale: SiteLocale = locale.value === 'zh' ? 'en' : 'zh'
    const targetPath = localizedPath(route.path, targetLocale)
    return navigateTo({ path: targetPath, query: route.query, hash: route.hash })
  }
  return { locale, localePath, toggleLocale }
}
