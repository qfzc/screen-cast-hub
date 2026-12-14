import { createApp } from 'vue'
import { createPinia } from 'pinia'
import 'ant-design-vue/dist/reset.css'

import App from './App.vue'
import router from './router'
import i18n from './locales'
import './styles/index.scss'

createApp(App)
  .use(createPinia())
  .use(i18n)
  .use(router)
  .mount('#app')
