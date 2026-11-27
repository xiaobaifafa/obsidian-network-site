<script setup lang="ts">
import { englishPages } from '~/data/pages.en'
const route = useRoute()
const page = computed(() => englishPages[String(route.params.slug || '')] || null)
if (!page.value) throw createError({ statusCode: 404, statusMessage: 'Page not found' })
usePageSeo(computed(() => page.value?.title || ''), computed(() => page.value?.description || ''), computed(() => `/en/${page.value?.slug || ''}`))
</script>
<template>
<div v-if="page" class="content-page">
  <Breadcrumbs :title="page.title"/>
  <section class="page-hero wrap"><div class="page-eyebrow"><span></span>{{ page.eyebrow }}</div><h1>{{ page.title }}<span class="hero-period">.</span></h1><p>{{ page.intro }}</p><div class="page-hero-foot"><span>OBSIDIAN / INFORMATION</span><span>— {{ page.slug.toUpperCase() }}</span></div></section>
  <section class="page-content wrap"><aside><span class="eyebrow">ON THIS PAGE</span><a v-for="(section, i) in page.sections" :key="section.title" :href="`#section-${i}`">{{ String(i + 1).padStart(2, '0') }}　{{ section.title }}</a></aside>
    <div class="article-body"><article v-for="(section, i) in page.sections" :id="`section-${i}`" :key="section.title" class="article-section"><span class="article-index">{{ String(i + 1).padStart(2, '0') }} / GUIDE</span><h2>{{ section.title }}</h2><p v-for="paragraph in section.body" :key="paragraph">{{ paragraph }}</p><ul v-if="section.bullets"><li v-for="bullet in section.bullets" :key="bullet">{{ bullet }}</li></ul><ol v-if="section.steps"><li v-for="step in section.steps" :key="step">{{ step }}</li></ol></article>
      <div class="article-contact"><span>Need further assistance?</span><p>For plan, account or usage questions, use the official support channel provided at purchase. For general business enquiries, email admin@lxiaohei.com. Never share passwords or payment credentials.</p></div>
    </div>
  </section>
</div>
</template>
