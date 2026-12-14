<template>
  <a-config-provider :locale="locale === 'zh-CN' ? zhCN : enUS">
    <router-view />
  </a-config-provider>
</template>

<script setup lang="ts">
import { watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import enUS from 'ant-design-vue/es/locale/en_US'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'

const { locale, t } = useI18n()
const route = useRoute()

watchEffect(() => {
  document.documentElement.lang = locale.value
  dayjs.locale(locale.value === 'zh-CN' ? 'zh-cn' : 'en')
  const title = route.meta.title
  document.title = typeof title === 'string' ? `${t(title)} | Screen Cast Hub` : 'Screen Cast Hub'
})
</script>

<style>
#app {
  width: 100%;
  height: 100vh;
}
</style>
