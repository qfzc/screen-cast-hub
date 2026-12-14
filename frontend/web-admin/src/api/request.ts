import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import i18n, { getLocale } from '@/locales'
import { useAuthStore } from '@/store/auth'

const request: AxiosInstance = axios.create({
  baseURL: '/api/v1',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor
request.interceptors.request.use(
  (config) => {
    const authStore = useAuthStore()
    config.headers['Accept-Language'] = getLocale()
    if (authStore.token) {
      config.headers.Authorization = `Bearer ${authStore.token}`
    }
    if (authStore.userId) {
      config.headers['X-User-Id'] = String(authStore.userId)
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Translate stable API codes instead of displaying the server's default language.
// The caller displays the error once, with any context specific to that action.
function errorMessage(code?: number): string {
  const key = `errors.${code}`
  return i18n.global.t(i18n.global.te(key) ? key : 'errors.request')
}

request.interceptors.response.use(
  (response: AxiosResponse) => {
    const res = response.data
    if (!res.success && res.code !== 200) {
      return Promise.reject(new Error(errorMessage(res.code)))
    }
    return res
  },
  (error) => {
    const response = error.response
    if (response?.status === 401 && useAuthStore().isLoggedIn) {
      useAuthStore().logout()
    }
    error.message = response
      ? errorMessage(response.data?.code ?? response.status)
      : i18n.global.t('errors.network')
    return Promise.reject(error)
  }
)

// API Response type
export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

// Request methods
export const get = <T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
  return request.get(url, config)
}

export const post = <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
  return request.post(url, data, config)
}

export const put = <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
  return request.put(url, data, config)
}

export const del = <T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
  return request.delete(url, config)
}

export default request
