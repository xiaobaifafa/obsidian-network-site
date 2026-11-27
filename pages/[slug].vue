<script setup lang="ts">
import { pageBySlug } from '~/data/pages'
import { englishPages } from '~/data/pages.en'
const route = useRoute()
const { locale } = useSitePreferences()
const page = computed(() => {
  const slug = String(route.params.slug || '')
  return locale.value === 'en' ? (englishPages[slug] || pageBySlug(slug)) : pageBySlug(slug)
})
if (!page.value) throw createError({ statusCode: 404, statusMessage: 'Page not found' })
usePageSeo(computed(() => page.value?.title || ''), computed(() => page.value?.description || ''), computed(() => `/${page.value?.slug || ''}`))
</script>
<template>
<div v-if="page" class="content-page">
  <Breadcrumbs :title="page.title"/>
  <section class="page-hero wrap"><div class="page-eyebrow"><span></span>{{ page.eyebrow }}</div><h1>{{ page.title }}<span class="hero-period">.</span></h1><p>{{ page.intro }}</p><div class="page-hero-foot"><span>OBSIDIAN / INFORMATION</span><span>— {{ page.slug.toUpperCase() }}</span></div></section>
  <section class="page-content wrap"><aside><span class="eyebrow">{{ locale === 'zh' ? '本页目录' : 'ON THIS PAGE' }}</span><a v-for="(section, i) in page.sections" :key="section.title" :href="`#section-${i}`">{{ String(i + 1).padStart(2, '0') }}　{{ section.title }}</a></aside>
    <div class="article-body"><article v-for="(section, i) in page.sections" :id="`section-${i}`" :key="section.title" class="article-section"><span class="article-index">{{ String(i + 1).padStart(2, '0') }} / GUIDE</span><h2>{{ section.title }}</h2><p v-for="paragraph in section.body" :key="paragraph">{{ paragraph }}</p><ul v-if="section.bullets"><li v-for="bullet in section.bullets" :key="bullet">{{ bullet }}</li></ul><ol v-if="section.steps"><li v-for="step in section.steps" :key="step">{{ step }}</li></ol></article>
      <div class="article-contact"><span>{{ locale === 'zh' ? '需要进一步协助？' : 'Need further assistance?' }}</span><p>{{ locale === 'zh' ? '如需核实套餐、账户或使用问题，请通过购买时提供的官方支持渠道联系。一般业务咨询可发送邮件至 admin@lxiaohei.com。请勿向任何人提供密码或支付凭据。' : 'For plan, account or usage questions, use the official support channel provided at purchase. Never share passwords or payment credentials.' }}</p></div>
    </div>
  </section>
</div>
</template>
