import { createI18n } from 'vue-i18n'
import zhCN from './zh-CN'
import enUS from './en-US'

export type MessageSchema = typeof zhCN
export type AppLocale = 'zh-CN' | 'en-US'

const STORAGE_KEY = 'app-language'

export function isLocale(value: unknown): value is AppLocale {
  return value === 'zh-CN' || value === 'en-US'
}

function getDefaultLocale(): AppLocale {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (isLocale(stored)) return stored

  const language = navigator.languages?.find(lang => /^(zh|en)(-|$)/i.test(lang)) || navigator.language
  return /^zh(-|$)/i.test(language) ? 'zh-CN' : 'en-US'
}

const i18n = createI18n<[MessageSchema], AppLocale, false>({
  legacy: false,
  locale: getDefaultLocale(),
  fallbackLocale: 'zh-CN',
  messages: {
    'zh-CN': zhCN,
    'en-US': enUS
  }
})

export function setLocale(locale: AppLocale): void {
  i18n.global.locale.value = locale
  localStorage.setItem(STORAGE_KEY, locale)
}

export function getLocale(): AppLocale {
  return i18n.global.locale.value
}

export default i18n
