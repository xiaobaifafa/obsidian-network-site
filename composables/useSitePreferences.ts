export type SiteLocale = 'zh' | 'en'
export type SiteTheme = 'system' | 'light' | 'dark'

export function useSitePreferences() {
  const localeCookie = useCookie<SiteLocale>('lxh-locale', { default: () => 'zh', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 })
  const themeCookie = useCookie<SiteTheme>('lxh-theme', { default: () => 'system', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 })
  const locale = useState<SiteLocale>('lxh-locale-state', () => localeCookie.value === 'en' ? 'en' : 'zh')
  const theme = useState<SiteTheme>('lxh-theme-state', () => ['system', 'light', 'dark'].includes(themeCookie.value) ? themeCookie.value : 'system')
  watch(locale, value => { localeCookie.value = value })
  watch(theme, value => { themeCookie.value = value })
  const toggleLocale = () => { locale.value = locale.value === 'zh' ? 'en' : 'zh' }
  const toggleTheme = () => { theme.value = theme.value === 'dark' ? 'light' : theme.value === 'light' ? 'system' : 'dark' }
  const resolvedTheme = computed(() => theme.value === 'system' ? 'system' : theme.value)
  return { locale, theme, resolvedTheme, toggleLocale, toggleTheme }
}
