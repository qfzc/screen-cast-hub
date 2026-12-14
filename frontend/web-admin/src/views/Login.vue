<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <h1>{{ t('login.title') }}</h1>
        <p>{{ t('login.subtitle') }}</p>
      </div>

      <a-form
        :model="loginForm"
        :rules="rules"
        class="login-form"
        @finish="handleLogin"
      >
        <a-form-item name="username">
          <a-input
            v-model:value="loginForm.username"
            :placeholder="t('login.usernamePlaceholder')"
            :aria-label="t('login.username')"
            autocomplete="username"
            size="large"
          >
            <template #prefix><UserOutlined /></template>
          </a-input>
        </a-form-item>

        <a-form-item name="password">
          <a-input-password
            v-model:value="loginForm.password"
            :placeholder="t('login.passwordPlaceholder')"
            :aria-label="t('login.password')"
            autocomplete="current-password"
            size="large"
          >
            <template #prefix><LockOutlined /></template>
          </a-input-password>
        </a-form-item>

        <a-form-item>
          <a-button
            type="primary"
            size="large"
            :loading="loading"
            class="login-btn"
            html-type="submit"
          >
            {{ t('login.login') }}
          </a-button>
        </a-form-item>
      </a-form>

      <!-- Language Switcher -->
      <div class="lang-switcher">
        <a-button type="link" :lang="locale === 'zh-CN' ? 'en' : 'zh-CN'" @click="toggleLanguage">
          {{ locale === 'zh-CN' ? t('common.english') : t('common.chinese') }}
        </a-button>
        <a-button type="link" :href="locale === 'zh-CN' ? '/' : '/en/'">{{ t('login.about') }}</a-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import { UserOutlined, LockOutlined } from '@ant-design/icons-vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/store/auth'
import { setLocale } from '@/locales'
import { validationMessage } from '@/locales/format'

const { t, locale } = useI18n()
const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const loading = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [
    { required: true, message: validationMessage('login.usernameRequired') }
  ],
  password: [
    { required: true, message: validationMessage('login.passwordRequired') },
    { min: 6, message: validationMessage('login.passwordMinLength') }
  ]
}

function toggleLanguage() {
  const newLocale = locale.value === 'zh-CN' ? 'en-US' : 'zh-CN'
  setLocale(newLocale)
}

async function handleLogin() {
  loading.value = true
  try {
    await authStore.login(loginForm.username, loginForm.password)
    message.success(t('login.loginSuccess'))

    const redirect = route.query.redirect as string
    router.push(redirect || '/dashboard')
  } catch (error: any) {
    message.error(error.message || t('login.loginFailed'))
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f7faff, #ddeaff);
}

.login-box {
  width: min(400px, 92%);
  padding: clamp(20px, 6vw, 40px);
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h1 {
  font-size: 28px;
  color: #303133;
  margin-bottom: 8px;
}

.login-header p {
  font-size: 14px;
  color: #485c73;
}

.login-form {
  width: 100%;
}

.login-btn {
  width: 100%;
}

.lang-switcher {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
}
</style>
