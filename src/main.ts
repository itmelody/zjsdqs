import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'
import router from './router'
import App from './App.vue'
import { initSaPersist } from './stores/assessment'
import 'ant-design-vue/dist/reset.css'
import './styles/app.scss'

const app = createApp(App)

app.use(createPinia())
initSaPersist()
app.use(router)
app.use(Antd)

app.mount('#app')
