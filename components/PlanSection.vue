<script setup lang="ts">
import { planDescriptionToHtml } from '~/utils/markdown'
interface Plan { id: string; name: string; monthlyPrice: number | null; yearlyPrice: number | null; traffic: string; speed: string; devices: string; description: string }
const { data: config } = usePublicSiteConfig()
const { buildRegisterUrl } = useInviteCode()
const registerHref = computed(() => buildRegisterUrl(config.value?.service.registerUrl))
const { locale } = useSitePreferences()
const { data, pending, error, refresh } = useFetch<{ success: boolean; plans: Plan[]; error?: string; detail?: string; updatedAt?: string }>('/api/plans', {
  server: true, lazy: false, immediate: true, timeout: 20000, retry: 0,
  default: () => ({ success: false, plans: [] })
})
const money = (value: number | null) => value === null ? (locale.value === 'zh' ? '以购买页为准' : 'See checkout') : `¥${value.toFixed(2).replace(/\.00$/, '')}`
const retryPlans = () => refresh()
</script>
<template>
<section class="plans-section" id="plans"><div class="wrap">
  <div class="section-heading"><div><span class="eyebrow">PLANS / CHOOSE YOUR PLAN</span><h2>{{ locale === 'zh' ? '找到适合你的' : 'Find your' }}<span class="marker">{{ locale === 'zh' ? '连接方式' : ' connection' }}</span></h2><p>{{ locale === 'zh' ? '套餐信息由业务系统实时提供；价格与权益以接口及最终结算页为准。' : 'Plans are loaded live. Final prices and benefits are confirmed at checkout.' }}</p></div><span class="live-note"><i></i>{{ locale === 'zh' ? '实时套餐' : 'LIVE PLANS' }}</span></div>
  <div v-if="pending" class="plan-state"><span class="spinner"></span>{{ locale === 'zh' ? '正在获取实时套餐信息…' : 'Loading live plans…' }}<small>{{ locale === 'zh' ? '页面其他内容不受影响' : 'The rest of the site remains available.' }}</small></div>
  <div v-else-if="error || !data?.success || !data.plans?.length" class="plan-state plan-error"><b>{{ locale === 'zh' ? '暂时无法加载套餐' : 'Plans are temporarily unavailable' }}</b><p>{{ locale === 'zh' ? (data?.error || '套餐接口暂时不可用，请稍后重试。') : 'The plan service did not respond. Please try again.' }}</p><small v-if="data?.detail" class="plan-error-detail">{{ locale === 'zh' ? '诊断信息：' : 'Diagnostic: ' }}{{ data.detail }}</small><button class="text-button" type="button" @click="retryPlans">{{ locale === 'zh' ? '重新获取 ↻' : 'Try again ↻' }}</button></div>
  <div v-else class="plan-grid"><article v-for="(plan, index) in data.plans" :key="plan.id" class="plan-card" :class="{ featured: index === 1 }">
    <div class="plan-top"><span class="plan-index">{{ String(index + 1).padStart(2, '0') }}</span><span v-if="index === 1" class="plan-tag">{{ locale === 'zh' ? '热门选择' : 'POPULAR' }}</span></div>
    <h3>{{ plan.name }}</h3><div class="plan-price"><strong>{{ money(plan.monthlyPrice) }}</strong><span>{{ locale === 'zh' ? '/ 月' : '/ month' }}</span></div><div class="year-price">{{ locale === 'zh' ? '年付：' : 'Yearly: ' }}{{ money(plan.yearlyPrice) }}</div>
    <div class="plan-specs"><div><span>{{ locale === 'zh' ? '每月流量' : 'Traffic' }}</span><b>{{ plan.traffic }}</b></div><div><span>{{ locale === 'zh' ? '速率说明' : 'Speed' }}</span><b>{{ plan.speed }}</b></div><div><span>{{ locale === 'zh' ? '设备数量' : 'Devices' }}</span><b>{{ plan.devices }}</b></div></div>
    <details v-if="plan.description" class="plan-details"><summary>{{ locale === 'zh' ? '查看完整套餐介绍' : 'Full plan details' }} <span>＋</span></summary><div class="markdown-content" v-html="planDescriptionToHtml(plan.description)"></div></details>
    <p v-else class="plan-no-description">{{ locale === 'zh' ? '该套餐暂未提供文字详情，请以购买页面展示的权益为准。' : 'No description is available. Please check the checkout page.' }}</p>
    <div class="plan-actions"><a v-if="config?.service.purchaseUrl" :href="config.service.purchaseUrl" class="plan-action" target="_blank" rel="noopener noreferrer">{{ locale === 'zh' ? '查看购买入口' : 'Purchase plan' }} <span>↗</span></a><a v-if="config?.service.registerUrl" :href="registerHref" class="plan-action secondary-plan-action" target="_blank" rel="noopener noreferrer">{{ locale === 'zh' ? '注册查看' : 'Register' }} <span>↗</span></a><span v-if="!config?.service.purchaseUrl && !config?.service.registerUrl" class="plan-no-description">{{ locale === 'zh' ? '购买入口待配置' : 'Purchase link not configured' }}</span></div>
  </article></div>
  <p v-if="data?.success && data.updatedAt" class="data-time">{{ locale === 'zh' ? '数据更新时间：' : 'Updated: ' }}{{ new Date(data.updatedAt).toLocaleString(locale === 'zh' ? 'zh-CN' : 'en-US', { hour12: false }) }}</p>
  <p class="plans-footnote">{{ locale === 'zh' ? '套餐所含线路、地区、有效期及权益以对应产品说明和结算页面为准，不同套餐可能有所不同。' : 'Routes, regions, validity and benefits vary by plan. Refer to each plan and checkout page.' }}</p>
</div></section>
</template>
