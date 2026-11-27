<script setup lang="ts">
const { data: config } = usePublicSiteConfig()
const { locale } = useSitePreferences()
</script>
<template>
<footer class="site-footer">
  <div class="wrap footer-main">
    <div class="footer-brand"><NuxtLink to="/" class="brand"><img class="brand-logo" src="/brand-icon.png" alt="" width="38" height="38" /><span class="brand-name">{{ config?.site.name || '黑曜网络' }}</span></NuxtLink><p>{{ locale === 'zh' ? '专注优质跨境网络体验。' : 'A considered approach to cross-border connectivity.' }}</p></div>
    <div class="footer-col"><b>{{ locale === 'zh' ? '了解服务' : 'Explore' }}</b><NuxtLink to="/routes">{{ locale === 'zh' ? '精品线路' : 'Routes' }}</NuxtLink><NuxtLink to="/cross-border">{{ locale === 'zh' ? '跨境网络' : 'Global Network' }}</NuxtLink><NuxtLink to="/streaming">{{ locale === 'zh' ? '流媒体' : 'Streaming' }}</NuxtLink><NuxtLink to="/ai">{{ locale === 'zh' ? 'AI 服务' : 'AI Services' }}</NuxtLink></div>
    <div class="footer-col"><b>{{ locale === 'zh' ? '支持' : 'Support' }}</b><NuxtLink to="/tutorials">{{ locale === 'zh' ? '使用教程' : 'Guides' }}</NuxtLink><NuxtLink to="/help">{{ locale === 'zh' ? '帮助中心' : 'Help Center' }}</NuxtLink><NuxtLink to="/about">{{ locale === 'zh' ? '关于我们' : 'About' }}</NuxtLink><a href="mailto:admin@lxiaohei.com">admin@lxiaohei.com</a></div>
    <div class="footer-col"><b>{{ locale === 'zh' ? '政策条款' : 'Policies' }}</b><NuxtLink to="/refund-policy">{{ locale === 'zh' ? '退款政策' : 'Refund Policy' }}</NuxtLink><NuxtLink to="/terms">{{ locale === 'zh' ? '服务条款' : 'Terms of Service' }}</NuxtLink><NuxtLink to="/privacy-policy">{{ locale === 'zh' ? '隐私政策' : 'Privacy Policy' }}</NuxtLink></div>
  </div>
  <div class="wrap footer-bottom"><span>© {{ new Date().getFullYear() }} {{ config?.site.name || '黑曜网络' }}</span><span>{{ locale === 'zh' ? '网络资源及服务可用性以实际套餐说明为准。' : 'Availability and service details are subject to each plan.' }}</span></div>
</footer>
</template>
