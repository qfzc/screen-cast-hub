import { computed, h } from 'vue'
import dayjs from 'dayjs'
import i18n, { getLocale } from './index'

const dateTime = computed(() => new Intl.DateTimeFormat(getLocale(), {
  year: 'numeric', month: 'short', day: 'numeric',
  hour: 'numeric', minute: '2-digit', second: '2-digit'
}))

export function formatTime(time?: string | null): string {
  if (!time) return '-'
  const value = dayjs(time)
  return value.isValid() ? dateTime.value.format(value.toDate()) : '-'
}

const fileSize = computed(() => new Intl.NumberFormat(getLocale(), {
  minimumFractionDigits: 1, maximumFractionDigits: 1
}))

export function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return fileSize.value.format(bytes / 1024) + ' KB'
  return fileSize.value.format(bytes / (1024 * 1024)) + ' MB'
}

const deviceStatuses = ['device.unbound', 'device.online', 'device.offline']
const taskStatuses = [
  'publish.statusPending', 'publish.statusPublished', 'publish.statusPlaying',
  'publish.statusCompleted', 'publish.statusCancelled'
]

export function deviceStatus(status: number) {
  return i18n.global.t(deviceStatuses[status] ?? 'publish.unknown')
}

export function taskStatus(status: number) {
  return i18n.global.t(taskStatuses[status] ?? 'publish.unknown')
}

// Ant Design stores validation results. Render the translation at display time
// so errors already on screen follow language changes without submitting again.
export function validationMessage(key: string) {
  return h(() => i18n.global.t(key))
}
