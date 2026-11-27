export type SiteLocale = 'zh' | 'en'
export type SiteTheme = 'system' | 'light' | 'dark'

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
  const themeCookie = useCookie<SiteTheme>('lxh-theme', { default: () => 'system', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 })
  // The URL is authoritative for language so crawlers and direct visitors receive
  // stable, independently indexable Chinese and English documents.
  const locale = useState<SiteLocale>('lxh-locale-state', () => isEnglishPath(route.path) ? 'en' : 'zh')
  const theme = useState<SiteTheme>('lxh-theme-state', () => ['system', 'light', 'dark'].includes(themeCookie.value) ? themeCookie.value : 'system')

  watch(() => route.path, path => {
    locale.value = isEnglishPath(path) ? 'en' : 'zh'
  }, { immediate: true })

  watch(locale, value => { localeCookie.value = value })
  watch(theme, value => { themeCookie.value = value })

  const localePath = (path: string) => localizedPath(path, locale.value)
  const toggleLocale = () => {
    const targetLocale: SiteLocale = locale.value === 'zh' ? 'en' : 'zh'
    const targetPath = localizedPath(route.path, targetLocale)
    return navigateTo({ path: targetPath, query: route.query, hash: route.hash })
  }
  const toggleTheme = () => { theme.value = theme.value === 'dark' ? 'light' : theme.value === 'light' ? 'system' : 'dark' }
  const resolvedTheme = computed(() => theme.value === 'system' ? 'system' : theme.value)
  return { locale, theme, resolvedTheme, localePath, toggleLocale, toggleTheme }
}
