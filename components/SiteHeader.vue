<script setup lang="ts">
const route = useRoute()
const menuOpen = ref(false)
const { data: config } = usePublicSiteConfig()
const { buildRegisterUrl } = useInviteCode()
const registerHref = computed(() => buildRegisterUrl(config.value?.service.registerUrl))
const { locale, theme, localePath, toggleLocale, toggleTheme } = useSitePreferences()
const workingLoginUrl = ref('')
let probeSequence = 0
watch(() => config.value?.service.loginDomains, async (domains) => {
  workingLoginUrl.value = config.value?.service.loginUrl || ''
  if (!import.meta.client || !domains?.length) return
  const sequence = ++probeSequence
  for (const candidate of domains) {
    try {
      const controller = new AbortController()
      const timeout = window.setTimeout(() => controller.abort(), 3500)
      await fetch(candidate, { method: 'HEAD', mode: 'no-cors', cache: 'no-store', signal: controller.signal })
      window.clearTimeout(timeout)
      if (sequence === probeSequence) workingLoginUrl.value = candidate
      return
    } catch { continue }
  }
}, { immediate: true })
const links = computed(() => locale.value === 'zh' ? [
  { label: '精品线路', to: localePath('/routes') }, { label: 'AI 服务', to: localePath('/ai') }, { label: '跨境网络', to: localePath('/cross-border') }, { label: '流媒体', to: localePath('/streaming') }, { label: '使用教程', to: localePath('/tutorials') }, { label: '帮助中心', to: localePath('/help') }
] : [
  { label: 'Routes', to: localePath('/routes') }, { label: 'AI Services', to: localePath('/ai') }, { label: 'Global Network', to: localePath('/cross-border') }, { label: 'Streaming', to: localePath('/streaming') }, { label: 'Guides', to: localePath('/tutorials') }, { label: 'Help', to: localePath('/help') }
])
watch(() => route.fullPath, () => { menuOpen.value = false })
const themeLabel = computed(() => theme.value === 'system' ? (locale.value === 'zh' ? '切换到深色' : 'Switch to dark') : theme.value === 'dark' ? (locale.value === 'zh' ? '切换到浅色' : 'Switch to light') : (locale.value === 'zh' ? '恢复跟随系统' : 'Follow system'))
</script>
<template>
<header class="site-header">
  <div class="header-inner wrap">
    <NuxtLink :to="localePath('/')" class="brand" :aria-label="locale === 'zh' ? `${config?.site.name || '黑曜网络'}首页` : `${config?.site.name || 'Obsidian Network'} home`">
      <img class="brand-logo" src="/brand-icon.png" alt="" width="38" height="38" />
      <span class="brand-name">{{ config?.site.name || '黑曜网络' }}</span>
    </NuxtLink>
    <nav class="desktop-nav" :aria-label="locale === 'zh' ? '主导航' : 'Main navigation'">
      <NuxtLink v-for="item in links" :key="item.to" :to="item.to" :class="{ active: route.path === item.to }">{{ item.label }}</NuxtLink>
    </nav>
    <div class="header-right">
      <div class="header-actions">
        <a v-if="workingLoginUrl" class="header-cta header-cta-login" :href="workingLoginUrl" target="_blank" rel="noopener noreferrer">{{ locale === 'zh' ? '登录' : 'Sign in' }} <span>↗</span></a>
        <a v-if="registerHref" class="header-cta header-cta-register" :href="registerHref" target="_blank" rel="noopener noreferrer">{{ locale === 'zh' ? '注册' : 'Register' }} <span>↗</span></a>
        <span v-if="!workingLoginUrl" class="config-missing">{{ locale === 'zh' ? '登录入口待配置' : 'Sign-in not configured' }}</span>
      </div>
      <div class="preference-actions">
        <button type="button" class="preference-button locale-button" @click="toggleLocale" :aria-label="locale === 'zh' ? 'Switch language to English' : '切换语言为中文'">{{ locale === 'zh' ? 'EN' : '中' }}</button>
        <button type="button" class="preference-button theme-button" @click="toggleTheme" :aria-label="themeLabel" :title="themeLabel"><span aria-hidden="true">{{ theme === 'dark' ? '☾' : theme === 'light' ? '☀' : '◐' }}</span></button>
      </div>
      <button class="menu-toggle" type="button" :aria-expanded="menuOpen" aria-controls="mobile-navigation" :aria-label="locale === 'zh' ? '切换导航' : 'Toggle navigation'" @click="menuOpen = !menuOpen"><i></i><i></i></button>
    </div>
  </div>
  <nav v-if="menuOpen" id="mobile-navigation" class="mobile-nav wrap" :aria-label="locale === 'zh' ? '移动导航' : 'Mobile navigation'">
    <NuxtLink v-for="item in links" :key="item.to" :to="item.to">{{ item.label }} <span>↗</span></NuxtLink>
    <NuxtLink :to="localePath('/about')">{{ locale === 'zh' ? '关于我们' : 'About' }}</NuxtLink>
  </nav>
</header>
</template>
